'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { siteConfig } from '@/lib/site-config';

export interface GithubState<T> {
  data: T | null;
  error: string | null;
  loading: boolean;
}

interface Store<T> {
  url: string;
  state: GithubState<T>;
  listeners: Set<() => void>;
  inFlight: boolean;
  subscribe: (onStoreChange: () => void) => () => void;
  getSnapshot: () => GithubState<T>;
}

const INITIAL_STATE: GithubState<never> = {
  data: null,
  error: null,
  loading: true,
};

/**
 * All live stores, keyed by request URL.
 *
 * The whole point of this module: previously each GitHub-backed section ran its
 * own `window.setInterval(fetch, 60_000)`, so a single page load kept four
 * independent timers alive, each firing its own request on its own schedule.
 * Now there is one shared timer that refreshes every subscribed store together,
 * and identical requests are deduplicated.
 */
const stores = new Map<string, Store<unknown>>();

let activeStores = 0;
let timerId: ReturnType<typeof setInterval> | null = null;

function emit<T>(store: Store<T>) {
  for (const listener of store.listeners) listener();
}

async function load<T>(store: Store<T>): Promise<void> {
  if (store.inFlight) return; // dedupe concurrent callers
  store.inFlight = true;

  try {
    const res = await fetch(store.url, { cache: 'no-store' });
    const payload = await res.json();

    if (!res.ok) {
      throw new Error(payload?.error || 'Failed to fetch data.');
    }

    store.state = { data: payload, error: null, loading: false };
  } catch (err) {
    // Keep any previously loaded data on refresh failure so a blip doesn't
    // blank out a section the visitor is already reading.
    store.state = {
      ...store.state,
      error: err instanceof Error ? err.message : 'Failed to fetch data.',
      loading: false,
    };
  } finally {
    store.inFlight = false;
    emit(store);
  }
}

/** Refresh every store, skipping the round entirely while the tab is hidden. */
async function refreshAll() {
  if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;

  await Promise.allSettled([...stores.values()].map((store) => load(store)));
}

function startTimer() {
  if (timerId !== null) return;
  timerId = setInterval(() => {
    void refreshAll();
  }, siteConfig.refreshIntervalMs);
}

function stopTimer() {
  if (timerId === null) return;
  clearInterval(timerId);
  timerId = null;
}

function getStore<T>(url: string): Store<T> {
  const existing = stores.get(url);
  if (existing) return existing as Store<T>;

  const store: Store<T> = {
    url,
    state: { ...INITIAL_STATE } as GithubState<T>,
    listeners: new Set(),
    inFlight: false,
    subscribe: (onStoreChange) => {
      store.listeners.add(onStoreChange);
      return () => {
        store.listeners.delete(onStoreChange);
      };
    },
    getSnapshot: () => store.state,
  };

  stores.set(url, store as Store<unknown>);
  return store;
}

/**
 * Fetch a GitHub-backed endpoint with shared caching, request deduplication and
 * a single refresh timer shared by every section on the page.
 *
 * Returns the same shape on the server and the first client render
 * (`loading: true`, no data) so hydration never mismatches.
 */
export function useGithubData<T>(url: string | null): GithubState<T> {
  const store = url ? getStore<T>(url) : null;

  useEffect(() => {
    if (!store) return;

    // First subscriber: kick off the fetch and start the shared timer.
    if (activeStores === 0) startTimer();
    activeStores += 1;

    // Load on first mount, and retry a previous failure when remounting.
    if (store.state.data === null && !store.inFlight) {
      void load(store);
    }

    return () => {
      activeStores -= 1;
      if (activeStores <= 0) {
        activeStores = 0;
        stopTimer();
      }
    };
  }, [store]);

  // No URL (shouldn't happen) still needs a valid hook result.
  const fallbackSubscribe = () => () => {};
  const serverState = INITIAL_STATE as GithubState<T>;

  return useSyncExternalStore(
    store ? store.subscribe : fallbackSubscribe,
    store ? store.getSnapshot : () => serverState,
    () => serverState,
  );
}
