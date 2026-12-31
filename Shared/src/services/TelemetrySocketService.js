import { GATEWAY_WS_URL } from '../config/gatewayConfig';

export class TelemetrySocketService {
  constructor({ clientId, role = 'driver', onMessage, onConnectionChange }) {
    this.clientId = clientId;
    this.role = role;
    this.onMessage = onMessage;
    this.onConnectionChange = onConnectionChange;

    this.ws = null;
    this.shouldStayConnected = false;
    this.reconnectAttempt = 0;
    this.reconnectTimer = null;
    this.pingTimer = null;
    this.pongTimeoutTimer = null;

    this.clientSeq = 0;
    this.lastServerSeq = 0;
    this.lastClientSeqAcked = 0;
    this.rttMs = 0;
    this.lastPingSentAt = 0;
  }

  connect() {
    this.shouldStayConnected = true;
    this._openSocket();
  }

  disconnect() {
    this.shouldStayConnected = false;
    this._clearTimers();
    if (this.ws) {
      try {
        this.ws.close(1000, 'normal_close');
      } catch (_e) {}
      this.ws = null;
    }
    this._notifyState('Offline');
  }

  _notifyState(state, meta = {}) {
    if (typeof this.onConnectionChange === 'function') {
      this.onConnectionChange({
        state, // 'Live' | 'Reconnecting' | 'Offline'
        rttMs: this.rttMs,
        lastServerSeq: this.lastServerSeq,
        ...meta,
      });
    }
  }

  _clearTimers() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
    if (this.pongTimeoutTimer) {
      clearTimeout(this.pongTimeoutTimer);
      this.pongTimeoutTimer = null;
    }
  }

  _openSocket() {
    this._clearTimers();
    if (!this.shouldStayConnected) return;

    const url = `${GATEWAY_WS_URL}?clientId=${encodeURIComponent(
      this.clientId
    )}&role=${encodeURIComponent(this.role)}`;

    try {
      const ws = new WebSocket(url);
      this.ws = ws;

      ws.onopen = () => {
        this.reconnectAttempt = 0;
        this._notifyState('Live');
        this._startHeartbeat();

        // Resume stream from last acknowledged sequence (PRD Section 9.3)
        if (this.lastServerSeq > 0) {
          this.send('session.resume', {
            lastServerSeq: this.lastServerSeq,
            lastClientSeqAcked: this.lastClientSeqAcked,
          });
        }
      };

      ws.onmessage = (event) => {
        try {
          const frame = JSON.parse(event.data);
          if (!frame || typeof frame.seq !== 'number') return;

          // Sequence de-duplication (PRD Section 6.3)
          if (frame.seq <= this.lastServerSeq) return;
          this.lastServerSeq = frame.seq;

          if (typeof frame.ackSeq === 'number' && frame.ackSeq > this.lastClientSeqAcked) {
            this.lastClientSeqAcked = frame.ackSeq;
          }

          if (frame.type === 'system.pong') {
            if (this.pongTimeoutTimer) {
              clearTimeout(this.pongTimeoutTimer);
              this.pongTimeoutTimer = null;
            }
            if (this.lastPingSentAt > 0) {
              this.rttMs = Math.max(1, Date.now() - this.lastPingSentAt);
              this._notifyState('Live');
            }
            return;
          }

          if (typeof this.onMessage === 'function') {
            this.onMessage(frame);
          }
        } catch (err) {
          console.log('[TelemetrySocket] Frame parse error:', err?.message);
        }
      };

      ws.onerror = () => {
        // Handled by onclose
      };

      ws.onclose = () => {
        this._clearTimers();
        this.ws = null;
        if (this.shouldStayConnected) {
          this._scheduleReconnect();
        } else {
          this._notifyState('Offline');
        }
      };
    } catch (_err) {
      if (this.shouldStayConnected) {
        this._scheduleReconnect();
      }
    }
  }

  _startHeartbeat() {
    this.pingTimer = setInterval(() => {
      if (this.ws && this.ws.readyState === 1) {
        this.lastPingSentAt = Date.now();
        this.send('system.ping', {});

        // PRD Section 9.3: if no pong within 10s, treat as dead and reconnect
        this.pongTimeoutTimer = setTimeout(() => {
          if (this.ws) {
            try {
              this.ws.close();
            } catch (_e) {}
          }
        }, 10000);
      }
    }, 15000);
  }

  _scheduleReconnect() {
    // Full jitter exponential back-off: base 500ms, cap 30,000ms (PRD NFR-04)
    const expDelay = Math.min(30000, 500 * Math.pow(2, this.reconnectAttempt));
    const jitteredDelay = Math.floor(Math.random() * expDelay);
    this.reconnectAttempt += 1;

    this._notifyState('Reconnecting', {
      attempt: this.reconnectAttempt,
      nextRetryMs: jitteredDelay,
    });

    this.reconnectTimer = setTimeout(() => {
      this._openSocket();
    }, jitteredDelay);
  }

  send(type, payload) {
    if (!this.ws || this.ws.readyState !== 1) {
      return { sent: false };
    }

    this.clientSeq += 1;
    const envelope = {
      v: 1,
      type,
      seq: this.clientSeq,
      ackSeq: this.lastServerSeq,
      ts: Date.now(),
      traceId: `trc_${Date.now()}_${this.clientSeq}`,
      payload,
    };

    try {
      this.ws.send(JSON.stringify(envelope));
      return { sent: true, seq: this.clientSeq };
    } catch (_err) {
      return { sent: false };
    }
  }
}

export default TelemetrySocketService;
