import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * False while the page is rendered ahead of time (build) and while React
 * attaches to that HTML; true from the next render on. Gate anything that
 * depends on the visitor (their date, their time zone) behind it, so the
 * prebuilt HTML and the first browser render always agree.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
