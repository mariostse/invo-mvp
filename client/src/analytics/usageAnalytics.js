const STORAGE_VISITOR = 'invo_usage_vid';
const STORAGE_SESSION = 'invo_usage_sid';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';

function randomId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `v-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export function getVisitorId() {
  try {
    let v = localStorage.getItem(STORAGE_VISITOR);
    if (!v) {
      v = randomId();
      localStorage.setItem(STORAGE_VISITOR, v);
    }
    return v;
  } catch {
    return randomId();
  }
}

export function getSessionId() {
  try {
    let s = sessionStorage.getItem(STORAGE_SESSION);
    if (!s) {
      s = randomId();
      sessionStorage.setItem(STORAGE_SESSION, s);
    }
    return s;
  } catch {
    return randomId();
  }
}

const queue = [];
let flushTimer = null;

export function enqueueUsageEvent(type, payload = {}) {
  queue.push({
    type,
    path: payload.path ?? (typeof window !== 'undefined' ? window.location.pathname : '/'),
    duration_seconds: payload.duration_seconds,
    meta: payload.meta,
  });
  scheduleFlush();
}

function scheduleFlush() {
  if (flushTimer) return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    flushAnalyticsQueue();
  }, 400);
}

export async function flushAnalyticsQueue() {
  if (queue.length === 0) return;
  const batch = queue.splice(0, 50);
  const body = {
    visitor_id: getVisitorId(),
    session_id: getSessionId(),
    events: batch.map((e) => ({
      type: e.type,
      path: e.path,
      duration_seconds: e.duration_seconds,
      meta: e.meta,
    })),
  };
  try {
    await fetch(`${API_BASE}/api/analytics/ingest`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(body),
    });
  } catch {
    // non-blocking
  }
}

export function startUsageHeartbeat(intervalMs = 25000) {
  const seconds = Math.max(1, Math.round(intervalMs / 1000));
  const tick = () => {
    if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
      enqueueUsageEvent('heartbeat', {
        duration_seconds: seconds,
        path: window.location.pathname,
      });
    }
  };
  const id = setInterval(tick, intervalMs);
  return () => clearInterval(id);
}

export function getAnalyticsContext() {
  return {
    visitor_id: getVisitorId(),
    session_id: getSessionId(),
  };
}
