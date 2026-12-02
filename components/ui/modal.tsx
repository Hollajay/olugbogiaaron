"use client";

import { AnimatePresence, m } from "motion/react";
import { type ReactNode, useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/cn";

const noopSubscribe = () => () => {};
const useIsClient = () =>
  useSyncExternalStore(noopSubscribe, () => true, () => false);

interface ModalProps {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
  className?: string;
  /** Extra keyboard handling while open (e.g. arrow keys in the lightbox). */
  onKeyDown?: (event: KeyboardEvent) => void;
}

/**
 * Accessible overlay: portals to <body>, makes the page behind it inert,
 * locks scroll, closes on Escape / backdrop click, and restores focus.
 */
export function Modal({ open, onClose, label, children, className, onKeyDown }: ModalProps) {
  const isClient = useIsClient();
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const onKeyDownRef = useRef(onKeyDown);

  useEffect(() => {
    onCloseRef.current = onClose;
    onKeyDownRef.current = onKeyDown;
  });

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const site = document.getElementById("site");
    const prevOverflow = document.body.style.overflow;

    site?.setAttribute("inert", "");
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => {
      panelRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    }, 30);

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      onKeyDownRef.current?.(event);
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKey);
      site?.removeAttribute("inert");
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open]);

  if (!isClient) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <m.div
          key="modal"
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label={label}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          onClick={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
          className={cn("fixed inset-0 z-90 overscroll-contain", className)}
        >
          {children}
        </m.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
