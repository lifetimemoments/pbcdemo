import type { Page } from '../App';

export type AnalyticsScope = 'site' | 'cms';

export type AnalyticsEventType = 'page_view' | 'click' | 'item_view' | 'time_spent';

export interface AnalyticsEvent {
  id: string;
  type: AnalyticsEventType;
  scope: AnalyticsScope;
  timestamp: string;
  sessionId: string;
  page?: Page | string;
  action?: string;
  label?: string;
  itemId?: number;
  itemName?: string;
  durationMs?: number;
}

const STORAGE_KEY = 'pbc_analytics_events_v1';
const SESSION_KEY = 'pbc_analytics_session_v1';

const isBrowser = typeof window !== 'undefined';

const getSessionId = (): string => {
  if (!isBrowser) return 'server-session';
  try {
    const existing = window.localStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const id = (window.crypto?.randomUUID?.() ?? `sess_${Date.now()}_${Math.random().toString(16).slice(2)}`);
    window.localStorage.setItem(SESSION_KEY, id);
    return id;
  } catch {
    return `sess_${Date.now()}_${Math.random().toString(16).slice(2)}`;
  }
};

const loadEvents = (): AnalyticsEvent[] => {
  if (!isBrowser) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as AnalyticsEvent[];
  } catch {
    return [];
  }
};

const saveEvents = (events: AnalyticsEvent[]) => {
  if (!isBrowser) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  } catch {
    // ignore write errors
  }
};

const appendEvent = (partial: Omit<AnalyticsEvent, 'id' | 'timestamp' | 'sessionId'>) => {
  const sessionId = getSessionId();
  const event: AnalyticsEvent = {
    id: (isBrowser && window.crypto?.randomUUID?.()) || `evt_${Date.now()}_${Math.random().toString(16).slice(2)}`,
    timestamp: new Date().toISOString(),
    sessionId,
    ...partial,
  };
  const existing = loadEvents();
  existing.push(event);
  saveEvents(existing);
};

export const trackPageView = (params: { scope: AnalyticsScope; page: Page | string }) => {
  appendEvent({ type: 'page_view', ...params });
};

export const trackClick = (params: { scope: AnalyticsScope; page?: Page | string; action: string; label?: string }) => {
  appendEvent({ type: 'click', ...params });
};

export const trackItemView = (params: { scope: AnalyticsScope; page?: Page | string; itemId: number; itemName?: string }) => {
  appendEvent({ type: 'item_view', ...params });
};

export const trackTimeOnPage = (params: { scope: AnalyticsScope; page: Page | string; durationMs: number }) => {
  if (params.durationMs < 500) return;
  appendEvent({ type: 'time_spent', ...params });
};

export const clearAnalyticsData = () => {
  if (!isBrowser) return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore clear errors
  }
};

export const getAllAnalyticsEvents = (): AnalyticsEvent[] => {
  return loadEvents();
};
