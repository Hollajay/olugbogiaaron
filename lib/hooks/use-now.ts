"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * A shared ticking clock. Returns `null` on the server and during hydration so
 * markup always matches, then the live timestamp on the client. One interval
 * per tick rate is shared by every subscriber.
 */
interface Clock {
  now: number | null;
  listeners: Set<() => void>;
  timer?: ReturnType<typeof setInterval>;
}

const clocks = new Map<number, Clock>();

function getClock(interval: number): Clock {
  let clock = clocks.get(interval);
  if (!clock) {
    clock = { now: null, listeners: new Set() };
    clocks.set(interval, clock);
  }
  return clock;
}

function subscribe(interval: number, listener: () => void) {
  const clock = getClock(interval);
  clock.listeners.add(listener);
  if (!clock.timer) {
    const tick = () => {
      clock.now = Date.now();
      clock.listeners.forEach((l) => l());
    };
    tick();
    clock.timer = setInterval(tick, interval);
  }
  return () => {
    clock.listeners.delete(listener);
    if (clock.listeners.size === 0 && clock.timer) {
      clearInterval(clock.timer);
      clock.timer = undefined;
    }
  };
}

export function useNow(interval = 1000): number | null {
  const sub = useCallback(
    (listener: () => void) => subscribe(interval, listener),
    [interval],
  );
  const getSnapshot = useCallback(() => getClock(interval).now, [interval]);
  return useSyncExternalStore(sub, getSnapshot, () => null);
}
