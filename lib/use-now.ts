"use client";
import { useSyncExternalStore } from "react";

/**
 * Current time, ticking once per second on the client.
 * Returns `null` during server rendering and hydration so time-dependent UI
 * never causes a hydration mismatch.
 */
let now = 0;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (!timer) {
    now = Date.now();
    timer = setInterval(() => {
      now = Date.now();
      listeners.forEach((l) => l());
    }, 1000);
  }
  return () => {
    listeners.delete(cb);
    if (!listeners.size && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

export function useNow(): number | null {
  return useSyncExternalStore(
    subscribe,
    () => {
      if (!now) now = Date.now();
      return now;
    },
    () => null,
  );
}
