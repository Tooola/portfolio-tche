import { useEffect, useRef } from 'react';
import { API_BASE_URL } from '../services/api';

const VISITOR_KEY = 'fayomi_visitor_id';
const SESSION_KEY = 'fayomi_session_id';

function randomId(prefix: string): string {
  const bytes = new Uint8Array(10);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${prefix}_${hex}`;
}

export function getVisitorId(): string {
  try {
    let id = window.localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = randomId('v');
      window.localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return randomId('v');
  }
}

function getSessionId(): string {
  try {
    let id = window.sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = randomId('s');
      window.sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return randomId('s');
  }
}

function sendHeartbeat(visitId: string, durationSeconds: number) {
  if (!visitId || durationSeconds < 1) return;
  const url = `${API_BASE_URL}/analytics/heartbeat`;
  const body = JSON.stringify({ visitId, durationSeconds });

  if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
    const blob = new Blob([body], { type: 'text/plain' });
    navigator.sendBeacon(url, blob);
    return;
  }

  void fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
    credentials: 'include',
  }).catch(() => {});
}

export function useAnalyticsTracker(pathname: string) {
  const visitIdRef = useRef<string | null>(null);
  const startedAtRef = useRef<number>(Date.now());
  const accumulatedRef = useRef<number>(0);

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) return;

    const controller = new AbortController();
    visitIdRef.current = null;
    startedAtRef.current = Date.now();
    accumulatedRef.current = 0;

    const payload = {
      visitorId: getVisitorId(),
      sessionId: getSessionId(),
      path: pathname,
      pageTitle: document.title || '',
      referrer: document.referrer || '',
      language: navigator.language || '',
      screenWidth: window.screen?.width || 0,
      screenHeight: window.screen?.height || 0,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || '',
    };

    void fetch(`${API_BASE_URL}/analytics/pageview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      credentials: 'include',
      signal: controller.signal,
    })
      .then((res) => (res.ok && res.status !== 204 ? res.json() : null))
      .then((json) => {
        if (json?.data?.visitId) {
          visitIdRef.current = json.data.visitId;
        }
      })
      .catch(() => {});

    const flush = () => {
      if (!visitIdRef.current) return;
      const elapsed = Math.floor((Date.now() - startedAtRef.current) / 1000);
      const total = accumulatedRef.current + (document.visibilityState === 'visible' ? elapsed : 0);
      sendHeartbeat(visitIdRef.current, total);
    };

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        flush();
      }
    }, 15_000);

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        accumulatedRef.current += Math.floor((Date.now() - startedAtRef.current) / 1000);
        if (visitIdRef.current) {
          sendHeartbeat(visitIdRef.current, accumulatedRef.current);
        }
      } else {
        startedAtRef.current = Date.now();
      }
    };

    const onPageHide = () => flush();

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);

    return () => {
      controller.abort();
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
      flush();
    };
  }, [pathname]);
}
