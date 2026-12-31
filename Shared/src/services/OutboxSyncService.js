    import AsyncStorage from '@react-native-async-storage/async-storage';
import { GATEWAY_HTTP_URL } from '../config/gatewayConfig';

const OUTBOX_KEY = '@uberedgeai_outbox_ops_v1';
const HLC_KEY = '@uberedgeai_hlc_state_v1';

// Pure Domain CRDT Merge (PRD Section 10.4)
export function mergeTripState(local, remote) {
  if (!local) return remote;
  if (!remote) return local;

  // 1. Max-Ordinal Lattice for Status (CANCELLED=99 always dominates)
  const localOrd = Number(local.ordinal || 0);
  const remoteOrd = Number(remote.ordinal || 0);
  const winStatus =
    remoteOrd === 99 || remoteOrd > localOrd
      ? { status: remote.status, ordinal: remoteOrd }
      : { status: local.status, ordinal: localOrd };

  // 2. LWW-Register (HLC) for Pickup & Dropoff
  const winDropoff =
    String(remote.dropoffHlc || '') > String(local.dropoffHlc || '')
      ? { dropoff: remote.dropoff, dropoffHlc: remote.dropoffHlc }
      : { dropoff: local.dropoff, dropoffHlc: local.dropoffHlc };

  // 3. OR-Set (Add-Wins) Union for Stop Notes
  const noteMap = new Map();
  for (const n of [...(local.stopNotes || []), ...(remote.stopNotes || [])]) {
    if (n?.tag) noteMap.set(n.tag, n);
  }

  return {
    ...local,
    ...remote,
    ...winStatus,
    ...winDropoff,
    stopNotes: Array.from(noteMap.values()),
  };
}

export class OutboxSyncService {
  constructor({ driverId, deviceId = 'dev_mobile_01', onQueueChange }) {
    this.driverId = driverId;
    this.deviceId = deviceId;
    this.onQueueChange = onQueueChange;
    this.hlc = { l: 0, c: 0 };
    this.counter = 0;
    this.isSyncing = false;
  }

  async _nextHlc() {
    const raw = await AsyncStorage.getItem(HLC_KEY);
    if (raw) {
      try {
        this.hlc = JSON.parse(raw);
      } catch (_e) {}
    }

    const pt = Date.now();
    if (pt > this.hlc.l) {
      this.hlc = { l: pt, c: 0 };
    } else {
      this.hlc = { l: this.hlc.l, c: this.hlc.c + 1 };
    }

    await AsyncStorage.setItem(HLC_KEY, JSON.stringify(this.hlc));
    const hexCounter = this.hlc.c.toString(16).padStart(4, '0');
    return `${this.hlc.l}:${hexCounter}:${this.deviceId}`;
  }

  async getPendingOps() {
    const raw = await AsyncStorage.getItem(OUTBOX_KEY);
    if (!raw) return [];
    try {
      const list = JSON.parse(raw);
      return Array.isArray(list) ? list : [];
    } catch (_e) {
      return [];
    }
  }

  async enqueueOp({ entity = 'trip', entityId, field, crdt, value }) {
    this.counter += 1;
    const hlc = await this._nextHlc();
    const opId = `op_${Date.now()}_${this.counter}_${Math.random()
      .toString(36)
      .slice(2, 7)}`;

    const op = {
      opId,
      entity,
      entityId,
      field,
      crdt,
      value,
      hlc,
      vclock: { [this.deviceId]: this.counter },
      state: 'PENDING',
      createdAt: Date.now(),
    };

    const current = await this.getPendingOps();
    const updated = [...current, op];
    await AsyncStorage.setItem(OUTBOX_KEY, JSON.stringify(updated));

    if (typeof this.onQueueChange === 'function') {
      this.onQueueChange(updated.length);
    }

    // Attempt immediate flush (if offline, it safely stays queued in AsyncStorage)
    this.flush();
    return op;
  }

  async flush() {
    if (this.isSyncing) return { synced: 0 };
    const pending = await this.getPendingOps();
    if (pending.length === 0) {
      if (typeof this.onQueueChange === 'function') this.onQueueChange(0);
      return { synced: 0 };
    }

    this.isSyncing = true;
    try {
      const response = await fetch(`${GATEWAY_HTTP_URL}/v1/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          driverId: this.driverId,
          deviceId: this.deviceId,
          ops: pending,
          clientClock: { [this.deviceId]: this.counter },
        }),
      });

      if (!response.ok) {
        return { synced: 0 };
      }

      const data = await response.json();
      const acceptedSet = new Set(data?.accepted || []);

      const remaining = pending.filter((op) => !acceptedSet.has(op.opId));
      await AsyncStorage.setItem(OUTBOX_KEY, JSON.stringify(remaining));

      if (typeof this.onQueueChange === 'function') {
        this.onQueueChange(remaining.length);
      }

      return {
        synced: acceptedSet.size,
        mergedTrips: data?.mergedTrips || {},
      };
    } catch (_err) {
      // Offline / unreachable: ops remain safely persisted until reconnect
      return { synced: 0 };
    } finally {
      this.isSyncing = false;
    }
  }
}

export default OutboxSyncService;
