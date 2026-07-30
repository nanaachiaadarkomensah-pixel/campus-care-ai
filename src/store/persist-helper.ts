import { persist as zustandPersist, createJSONStorage as _create } from "zustand/middleware";

/* Thin re-export so the store file has a single import surface and we can
   swap localStorage for a Supabase/Firebase-backed store in one place. */
export const persist = zustandPersist;

export function createJSONStorage() {
  return _create(() => {
    if (typeof window === "undefined") {
      // SSR-safe no-op storage
      return {
        getItem: () => null,
        setItem: () => undefined,
        removeItem: () => undefined,
      };
    }
    return window.localStorage;
  });
}
