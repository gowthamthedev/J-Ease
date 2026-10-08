"use client";

import { useState, useSyncExternalStore, type SetStateAction } from "react";

const noop = () => () => {};

/** True after hydration (for portals and browser-only UI), without a setState-in-effect. */
export function useMounted() {
  return useSyncExternalStore(noop, () => true, () => false);
}

/**
 * A list-highlight index that resets to 0 whenever `resetKey` changes (e.g. a new
 * search query), derived during render instead of reset in an effect.
 */
export function useResettableIndex(resetKey: string) {
  const [state, setState] = useState({ key: resetKey, index: 0 });
  const index = state.key === resetKey ? state.index : 0;
  const setIndex = (next: SetStateAction<number>) =>
    setState((prev) => {
      const current = prev.key === resetKey ? prev.index : 0;
      return { key: resetKey, index: typeof next === "function" ? next(current) : next };
    });
  return [index, setIndex] as const;
}

/** Reads a localStorage flag once on the client (server render: `serverValue`). */
export function useStorageFlag(key: string, serverValue: boolean, compute: (value: string | null) => boolean) {
  return useSyncExternalStore(
    noop,
    () => {
      try {
        return compute(localStorage.getItem(key));
      } catch {
        return compute(null);
      }
    },
    () => serverValue,
  );
}
