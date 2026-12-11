"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type UploadStatus = "queued" | "uploading" | "done" | "error";

export interface UploadJob {
  id: string;
  name: string;
  /** Object URL of the original file for the tray thumbnail. */
  preview: string;
  progress: number;
  status: UploadStatus;
  error?: string;
}

const MAX_PER_BATCH = 12;
const CLEAR_DONE_AFTER_MS = 2600;

function messageFor(error: unknown) {
  if (!(error instanceof Error)) return "Something went wrong. Please try again.";
  if (error.name === "ImageProcessingError") return error.message;
  const code = (error as { code?: string }).code ?? "";
  if (code.includes("unauthorized") || code.includes("permission")) {
    return "Upload was blocked. Please try again later.";
  }
  if (code === "upload-rate-limit") return "The upload limit was reached. Please try again later.";
  if (code === "invalid-image") return "This photo could not be read. Try a different JPEG or WebP.";
  if (code === "image-too-large") return "That photo is too large after compression. Try a smaller one.";
  if (code.includes("network") || code.includes("retry-limit")) {
    return "Network issue — check your connection and retry.";
  }
  return "Something went wrong. Please try again.";
}

/**
 * Sequential upload queue with per-file progress. The queue itself lives in
 * a ref (it holds File objects and drives the loop); React state only holds
 * what the tray renders.
 */
export function useUploader(onBatchDone?: (uploaded: number) => void) {
  const [jobs, setJobs] = useState<UploadJob[]>([]);
  const queueRef = useRef<Array<{ id: string; file: File }>>([]);
  const runningRef = useRef(false);
  const previewsRef = useRef(new Set<string>());
  const onDoneRef = useRef(onBatchDone);

  useEffect(() => {
    onDoneRef.current = onBatchDone;
  });

  useEffect(() => {
    const previews = previewsRef.current;
    return () => previews.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const patch = useCallback((id: string, update: Partial<UploadJob>) => {
    setJobs((list) => list.map((j) => (j.id === id ? { ...j, ...update } : j)));
  }, []);

  const remove = useCallback((predicate: (job: UploadJob) => boolean) => {
    setJobs((list) => {
      const removed = list.filter(predicate);
      removed.forEach((j) => {
        URL.revokeObjectURL(j.preview);
        previewsRef.current.delete(j.preview);
      });
      return removed.length ? list.filter((j) => !predicate(j)) : list;
    });
  }, []);

  const run = useCallback(async () => {
    if (runningRef.current) return;
    runningRef.current = true;
    let uploaded = 0;

    try {
      const api = await import("@/lib/firebase/photos");
      while (queueRef.current.length) {
        const { id, file } = queueRef.current.shift()!;
        patch(id, { status: "uploading", progress: 0.02 });
        try {
          await api.uploadPhoto(file, (p) => patch(id, { progress: Math.max(0.02, p) }));
          patch(id, { status: "done", progress: 1 });
          uploaded += 1;
        } catch (error) {
          console.error("[gallery] upload failed", error);
          patch(id, { status: "error", error: messageFor(error) });
        }
      }
    } catch (error) {
      console.error("[gallery] uploader failed to load", error);
      const failed = new Set(queueRef.current.map((q) => q.id));
      queueRef.current = [];
      setJobs((list) =>
        list.map((j) =>
          failed.has(j.id) ? { ...j, status: "error", error: "Couldn't connect. Please retry." } : j,
        ),
      );
    } finally {
      runningRef.current = false;
    }

    onDoneRef.current?.(uploaded);
    window.setTimeout(() => remove((j) => j.status === "done"), CLEAR_DONE_AFTER_MS);
  }, [patch, remove]);

  const addFiles = useCallback(
    (files: FileList | File[]) => {
      const images = Array.from(files)
        .filter((f) => f.type.startsWith("image/"))
        .slice(0, MAX_PER_BATCH);
      if (!images.length) return 0;

      const fresh = images.map((file) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const preview = URL.createObjectURL(file);
        previewsRef.current.add(preview);
        queueRef.current.push({ id, file });
        return { id, name: file.name, preview, progress: 0, status: "queued" } satisfies UploadJob;
      });

      setJobs((list) => [...list, ...fresh]);
      void run();
      return images.length;
    },
    [run],
  );

  const dismiss = useCallback(
    (id: string) => remove((j) => j.id === id && j.status !== "uploading"),
    [remove],
  );

  const busy = jobs.some((j) => j.status === "uploading" || j.status === "queued");

  return { jobs, addFiles, dismiss, busy };
}
