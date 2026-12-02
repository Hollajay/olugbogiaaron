"use client";

import { useEffect, useState } from "react";

import { isFirebaseConfigured } from "@/lib/firebase/config";
import type { LiveStatus } from "@/lib/types";

type Unsubscribe = () => void;

export type LiveQueryStarter<T> = (
  onData: (data: T[]) => void,
  onError: (error: unknown) => void,
) => Promise<Unsubscribe>;

interface LiveState<T> {
  status: LiveStatus;
  data: T[];
}

/**
 * Subscribes to a realtime Firestore query once `enabled` turns true.
 * `start` must be a stable (module-level) function that lazy-loads the
 * Firebase module, so the SDK is only downloaded when it's needed.
 */
export function useLiveQuery<T>(
  start: LiveQueryStarter<T>,
  enabled: boolean,
): LiveState<T> {
  const [state, setState] = useState<LiveState<T>>({
    status: "loading",
    data: [],
  });

  useEffect(() => {
    if (!enabled || !isFirebaseConfigured) return;

    let active = true;
    let unsubscribe: Unsubscribe | undefined;

    const fail = (error: unknown) => {
      console.error("[firebase] live query failed", error);
      if (active) setState((s) => ({ ...s, status: "error" }));
    };

    start((data) => {
      if (active) setState({ status: "ready", data });
    }, fail)
      .then((unsub) => {
        if (active) unsubscribe = unsub;
        else unsub();
      })
      .catch(fail);

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [start, enabled]);

  return isFirebaseConfigured ? state : { status: "disabled", data: [] };
}
