import { useState, useEffect } from 'react';

let currentMetrics = {
  connectionState: 'Offline',
  rttMs: 0,
  lastServerSeq: 0,
  samplingMode: 'PASSIVE',
  fixCount: 0,
  rejectedCount: 0,
  lastRawCoords: null,
  lastFilteredCoords: null,
  speedMps: 0,
  accuracyM: 0,
  etaCorrectionSec: 0,
  etaConfidence: 0,
  etaSource: 'SERVER',
  pendingOpsCount: 0,
  surgeCells: [],
  recentLogs: [],
};

const listeners = new Set();

export function updateTelemetryMetrics(patch) {
  currentMetrics = {
    ...currentMetrics,
    ...patch,
  };
  listeners.forEach((fn) => fn(currentMetrics));
}

export function appendTelemetryLog(message) {
  const entry = `[${new Date().toLocaleTimeString()}] ${message}`;
  const updatedLogs = [entry, ...currentMetrics.recentLogs].slice(0, 40);
  updateTelemetryMetrics({ recentLogs: updatedLogs });
}

export function useTelemetryMetrics() {
  const [metrics, setMetrics] = useState(currentMetrics);

  useEffect(() => {
    listeners.add(setMetrics);
    return () => {
      listeners.delete(setMetrics);
    };
  }, []);

  return metrics;
}
