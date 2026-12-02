"use client";

import { AnimatePresence, m } from "motion/react";

import { AlertIcon, CheckIcon, CloseIcon, SpinnerIcon } from "@/components/ui/icons";

import type { UploadJob } from "./use-uploader";

interface UploadTrayProps {
  jobs: UploadJob[];
  onDismiss: (id: string) => void;
}

/** Floating progress panel for photo uploads. */
export function UploadTray({ jobs, onDismiss }: UploadTrayProps) {
  const done = jobs.filter((j) => j.status === "done").length;

  return (
    <AnimatePresence>
      {jobs.length > 0 && (
        <m.aside
          key="tray"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          aria-label="Photo uploads"
          className="fixed inset-x-3 bottom-3 z-40 rounded-3xl border border-wine-800/10 bg-ivory-50/95 p-4 shadow-[0_30px_60px_-20px_rgb(54_22_18/0.5)] backdrop-blur-md sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-96"
        >
          <p className="px-1 font-caps text-[0.6rem] tracking-[0.3em] text-wine-700 uppercase" aria-live="polite">
            Uploading {done}/{jobs.length}
          </p>
          <ul className="mt-3 max-h-64 space-y-2.5 overflow-y-auto pr-1">
            {jobs.map((job) => (
              <li key={job.id} className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
                <img src={job.preview} alt="" className="size-11 shrink-0 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-wine-900">{job.name}</p>
                  {job.status === "error" ? (
                    <p className="text-xs text-coral-700">{job.error}</p>
                  ) : (
                    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-wine-800/10">
                      <div
                        className="h-full origin-left rounded-full bg-coral-500 transition-transform duration-300"
                        style={{ transform: `scaleX(${job.progress})` }}
                      />
                    </div>
                  )}
                </div>
                <span className="grid size-7 shrink-0 place-items-center">
                  {job.status === "done" && <CheckIcon size={16} className="text-gold-600" />}
                  {(job.status === "uploading" || job.status === "queued") && (
                    <SpinnerIcon size={16} className="text-wine-600" />
                  )}
                  {job.status === "error" && (
                    <button
                      type="button"
                      onClick={() => onDismiss(job.id)}
                      className="grid size-7 place-items-center rounded-full text-wine-700 hover:bg-wine-800/10"
                      aria-label={`Dismiss failed upload ${job.name}`}
                    >
                      <CloseIcon size={14} />
                    </button>
                  )}
                </span>
              </li>
            ))}
          </ul>
          {jobs.some((j) => j.status === "error") && (
            <p className="mt-3 flex items-center gap-2 px-1 text-xs text-wine-700">
              <AlertIcon size={14} /> Some photos didn&apos;t upload. You can try those again.
            </p>
          )}
        </m.aside>
      )}
    </AnimatePresence>
  );
}
