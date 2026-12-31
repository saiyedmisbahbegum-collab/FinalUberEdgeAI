export class EtaCalculator {
  constructor(windowMs = 120000) {
    this.windowMs = windowMs;
    this.samples = []; // [{ t, speedMps }]
  }

  reset() {
    this.samples = [];
  }

  addSample(speedMps, timestamp = Date.now()) {
    this.samples.push({ t: timestamp, speedMps: Math.max(0, speedMps || 0) });
    const cutoff = timestamp - this.windowMs;
    while (this.samples.length > 0 && this.samples[0].t < cutoff) {
      this.samples.shift();
    }
  }

  /**
   * Adjusts server ETA based on recent speed profile (PRD Section 8.2).
   * @param {{ remainingMeters: number, serverEtaSec: number, serverEtaUpdatedAt: number }} params
   */
  predict({ remainingMeters = 0, serverEtaSec = 0, serverEtaUpdatedAt = 0 }) {
    const now = Date.now();
    const etaAgeSec = serverEtaUpdatedAt ? (now - serverEtaUpdatedAt) / 1000 : 999;

    if (this.samples.length < 5 || remainingMeters <= 0) {
      return {
        adjustedEtaSec: serverEtaSec,
        etaCorrectionSec: 0,
        confidence: 0.4,
        etaSource: 'SERVER',
        modelVersion: 'eta-lite-1.3.0',
      };
    }

    const avgSpeedMps =
      this.samples.reduce((sum, s) => sum + s.speedMps, 0) / this.samples.length;

    // Count stationary samples (< 0.8 m/s) as traffic stop penalty
    const stopRatio =
      this.samples.filter((s) => s.speedMps < 0.8).length / this.samples.length;

    const effectiveSpeed = Math.max(2.5, avgSpeedMps * (1 - stopRatio * 0.25));
    const edgeEtaSec = Math.round(remainingMeters / effectiveSpeed);
    const etaCorrectionSec = serverEtaSec > 0 ? edgeEtaSec - serverEtaSec : 0;

    // Confidence scales with sample count up to 120s
    const confidence = Number(
      Math.min(0.95, 0.5 + (this.samples.length / 120) * 0.45).toFixed(2)
    );

    // PRD rule: use EDGE ETA when confidence >= 0.7 and server ETA is > 20s old
    const useEdge = confidence >= 0.7 && etaAgeSec > 20;

    return {
      adjustedEtaSec: useEdge ? edgeEtaSec : serverEtaSec || edgeEtaSec,
      etaCorrectionSec,
      confidence,
      etaSource: useEdge ? 'EDGE' : 'SERVER',
      modelVersion: 'eta-lite-1.3.0',
    };
  }
}

export default EtaCalculator;
