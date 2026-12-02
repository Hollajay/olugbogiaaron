"use client";

import { useEffect, useState } from "react";

import { isFirebaseConfigured } from "@/lib/firebase/config";

/** The current guest's anonymous uid (restored from IndexedDB), or null. */
export function useUid(enabled: boolean) {
  const [uid, setUid] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled || !isFirebaseConfigured) return;
    let active = true;
    let unsubscribe: (() => void) | undefined;

    import("@/lib/firebase/app")
      .then(({ watchUid }) => {
        if (!active) return;
        unsubscribe = watchUid((next) => {
          if (active) setUid(next);
        });
      })
      .catch((error: unknown) => console.error("[firebase] auth failed", error));

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [enabled]);

  return uid;
}
