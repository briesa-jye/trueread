"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

/** Browser-only storage for the demo. Everything stays on this device. */
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
};

export function useStored<T>(key: string, initial: T): [T, (v: T | ((p: T) => T)) => void] {
  const k = `trueread:${key}`;
  const raw = useSyncExternalStore(
    subscribe,
    () => {
      try { return localStorage.getItem(k); } catch { return null; }
    },
    () => null,
  );
  const value = useMemo<T>(() => {
    if (raw == null) return initial;
    try { return JSON.parse(raw) as T; } catch { return initial; }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raw]);
  const set = useCallback(
    (v: T | ((p: T) => T)) => {
      let prev: T = initial;
      try { const r = localStorage.getItem(k); if (r != null) prev = JSON.parse(r) as T; } catch { /* keep initial */ }
      const next = typeof v === "function" ? (v as (p: T) => T)(prev) : v;
      try { localStorage.setItem(k, JSON.stringify(next)); } catch { /* not saved */ }
      listeners.forEach((l) => l());
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [k],
  );
  return [value, set];
}
