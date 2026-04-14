import { API_BASE } from '../services/api';

type ViteImportMeta = {
  env?: {
    DEV?: boolean;
  };
};

const { env } = (import.meta as unknown as ViteImportMeta) ?? {};
const IS_DEV = env?.DEV;

const ANALYTICS_ENDPOINT = `${API_BASE}/analytics/event`;
const CLIENT_ID_KEY = 'elarise-analytics-client-id';
const SESSION_ID_KEY = 'elarise-analytics-session-id';

const isBrowser = typeof window !== 'undefined';
let analyticsInitialized = false;

const log = (message: string, data?: unknown) => {
  if (IS_DEV) {
    console.log(`[analytics] ${message}`, data ?? '');
  }
};

const randomId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const getStorage = (type: 'local' | 'session') => {
  if (!isBrowser) {
    return undefined;
  }
  try {
    return type === 'local' ? window.localStorage : window.sessionStorage;
  } catch (_error) {
    return undefined;
  }
};

const ensureStoredId = (key: string, storage?: Storage): string => {
  if (!storage) {
    return randomId();
  }
  const existing = storage.getItem(key);
  if (existing) {
    return existing;
  }
  const generated = randomId();
  storage.setItem(key, generated);
  return generated;
};

const ensureClientId = () => ensureStoredId(CLIENT_ID_KEY, getStorage('local'));
const ensureSessionId = () => ensureStoredId(SESSION_ID_KEY, getStorage('session'));

type RelayPayload = {
  eventName: string;
  params?: Record<string, unknown>;
  clientId: string;
  userId?: string;
  timestampMicros?: number;
};

const sendPayload = async (payload: RelayPayload, preferBeacon = false): Promise<boolean> => {
  if (!isBrowser) {
    return false;
  }

  const requestBody = JSON.stringify(payload);

  if (preferBeacon && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
    try {
      const beaconSucceeded = navigator.sendBeacon(
        ANALYTICS_ENDPOINT,
        new Blob([requestBody], { type: 'application/json' })
      );
      if (beaconSucceeded) {
        return true;
      }
    } catch (error) {
      log('sendBeacon failed', error);
    }
  }

  try {
    const response = await fetch(ANALYTICS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      keepalive: true,
      body: requestBody,
    });

    if (!response.ok) {
      const message = await response.text();
      log('Analytics relay rejected request', message);
      return false;
    }

    return true;
  } catch (error) {
    log('Analytics relay failed', error);
    return false;
  }
};

const sendEvent = (eventName: string, params: Record<string, unknown> = {}, useBeacon = false) => {
  if (!isBrowser) {
    return Promise.resolve(false);
  }

  const clientId = ensureClientId();
  const sessionId = ensureSessionId();
  const payload: RelayPayload = {
    eventName,
    params: {
      session_id: sessionId,
      ...params,
    },
    clientId,
  };

  log(`Queueing analytics event ${eventName}`, payload.params);
  return sendPayload(payload, useBeacon);
};

export const trackPageView = (path?: string) => {
  if (!isBrowser) {
    return Promise.resolve(false);
  }

  const page_path = path ?? `${window.location.pathname}${window.location.search}`;
  const page_location = window.location.href;
  const page_title = document?.title ?? 'ELARIS Admin';

  return sendEvent(
    'page_view',
    {
      page_path,
      page_location,
      page_title,
    },
    true
  );
};

export const trackCustomEvent = (eventName: string, params?: Record<string, unknown>) =>
  sendEvent(eventName, params);

export const initAnalytics = () => {
  if (!isBrowser) {
    return;
  }

  if (analyticsInitialized) {
    return;
  }

  analyticsInitialized = true;
  ensureClientId();
  ensureSessionId();

  // Mark session start immediately, then log the first page view
  sendEvent('session_start', {
    page_location: window.location.href,
  });

  trackPageView();
};
