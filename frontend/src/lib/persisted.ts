import { useSyncExternalStore } from "react";

export type Store<T> = {
  get: () => T;
  set: (next: T | ((current: T) => T)) => void;
  subscribe: (listener: () => void) => () => void;
};

/** A value kept in localStorage, shared by every component and browser tab. */
export function persisted<T>(key: string, fallback: T, isValid: (value: unknown) => value is T): Store<T> {
  const listeners = new Set<() => void>();

  const read = (): T => {
    try {
      const raw = localStorage.getItem(key);
      const value: unknown = raw === null ? fallback : JSON.parse(raw);
      return isValid(value) ? value : fallback;
    } catch {
      return fallback;
    }
  };

  let current = read();
  const emit = () => listeners.forEach((listener) => listener());

  window.addEventListener("storage", (event) => {
    if (event.key !== key) return;
    current = read(); // changed in another tab
    emit();
  });

  return {
    get: () => current,
    set: (next) => {
      current = typeof next === "function" ? (next as (value: T) => T)(current) : next;
      try {
        localStorage.setItem(key, JSON.stringify(current));
      } catch {
        /* storage full or blocked: still works for this visit */
      }
      emit();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export function useStore<T>(store: Store<T>): T {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}
