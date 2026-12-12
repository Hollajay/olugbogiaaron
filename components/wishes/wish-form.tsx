"use client";

import { AnimatePresence, m } from "motion/react";
import { type FormEvent, useId, useRef, useState } from "react";

import { CheckIcon, SendIcon, SpinnerIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { isFirebaseConfigured } from "@/lib/firebase/config";
import { RELATIONS, WISH_LIMITS } from "@/lib/types";

const NAME_KEY = "olugbogi:wisher-name";
const LAST_SENT_KEY = "olugbogi:last-wish-at";
const COOLDOWN_MS = 20_000;

type Status = "idle" | "sending" | "sent" | "error";

const preloadWishes = () => {
  if (isFirebaseConfigured) void import("@/lib/firebase/wishes");
};

const readStorage = (key: string) => {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
};

const writeStorage = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable */
  }
};

export function WishForm() {
  const id = useId();
  const [name, setName] = useState("");
  const [relation, setRelation] = useState<string>("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const prefilled = useRef(false);

  const nameError = touched && !name.trim() ? "Please tell us who you are." : null;
  const messageError =
    touched && message.trim().length < WISH_LIMITS.minMessage ? "Please write a short wish." : null;

  const onFocus = () => {
    preloadWishes();
    // Returning guests: prefill their name once, on first interaction.
    if (!prefilled.current) {
      prefilled.current = true;
      const saved = readStorage(NAME_KEY);
      if (saved && !name) setName(saved);
    }
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    setError(null);

    const form = new FormData(event.currentTarget);
    if (form.get("company")) {
      // Honeypot filled: quietly pretend it worked.
      setStatus("sent");
      return;
    }
    if (!name.trim() || message.trim().length < WISH_LIMITS.minMessage) return;

    if (!isFirebaseConfigured) {
      setStatus("error");
      setError("You can leave a wish once the form is ready. Please check back soon.");
      return;
    }

    const lastSent = Number(readStorage(LAST_SENT_KEY)) || 0;
    if (Date.now() - lastSent < COOLDOWN_MS) {
      setStatus("error");
      setError("You just sent a wish. Please wait a few seconds before sending another.");
      return;
    }

    setStatus("sending");
    try {
      const { addWish } = await import("@/lib/firebase/wishes");
      await addWish({ name, message, relation: relation || undefined });
      writeStorage(NAME_KEY, name.trim());
      writeStorage(LAST_SENT_KEY, String(Date.now()));
      setStatus("sent");
      setMessage("");
      setRelation("");
      setTouched(false);
    } catch (err) {
      console.error("[wishes] send failed", err);
      setStatus("error");
      setError("We couldn't send your wish. Please check your connection and try again.");
    }
  };

  const remaining = WISH_LIMITS.message - message.length;

  return (
    <div className="relative overflow-hidden rounded-[2rem] bg-ivory-50 p-6 text-wine-900 shadow-[0_40px_80px_-40px_rgb(0_0_0/0.7)] sm:p-10">
      <div aria-hidden="true" className="absolute inset-0 texture-lace opacity-40" />

      <AnimatePresence mode="wait" initial={false}>
        {status === "sent" ? (
          <m.div
            key="sent"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex min-h-[28rem] flex-col items-center justify-center text-center"
            role="status"
          >
            <span className="grid size-16 place-items-center rounded-full bg-coral-500 text-ivory-50 shadow-[0_14px_30px_-12px_rgb(194_83_46/0.9)]">
              <CheckIcon size={28} />
            </span>
            <p className="mt-6 font-script text-5xl text-coral-600">Thank you</p>
            <p className="mt-3 max-w-xs text-lg text-wine-700">
              Your wish is on the wall. It means the world to us.
            </p>
            <button
              type="button"
              onClick={() => setStatus("idle")}
              className="mt-8 rounded-full px-6 py-3 font-caps text-[0.6rem] tracking-[0.28em] uppercase ring-1 ring-wine-800/25 transition-colors hover:bg-wine-800 hover:text-ivory-50"
            >
              Write another
            </button>
          </m.div>
        ) : (
          <m.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onSubmit={onSubmit}
            onFocusCapture={onFocus}
            noValidate
            className="relative"
          >
            <p className="font-caps text-[0.62rem] tracking-[0.36em] text-coral-600 uppercase">Kindly write</p>
            <h3 className="mt-2 font-display text-4xl font-medium">Leave us a wish</h3>

            {/* Honeypot for bots — hidden from people and assistive tech */}
            <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
              <label>
                Company
                <input type="text" name="company" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            <div className="mt-8 space-y-6">
              <div>
                <label htmlFor={`${id}-name`} className="font-caps text-[0.6rem] tracking-[0.28em] text-wine-700 uppercase">
                  Your name
                </label>
                <input
                  id={`${id}-name`}
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={WISH_LIMITS.name}
                  autoComplete="name"
                  aria-invalid={Boolean(nameError)}
                  aria-describedby={nameError ? `${id}-name-err` : undefined}
                  placeholder="e.g. Aunty Funmi"
                  className="mt-2 w-full border-b border-wine-800/25 bg-transparent py-2.5 text-xl text-wine-900 transition-colors outline-none placeholder:text-wine-400/60 focus:border-coral-500 aria-[invalid=true]:border-coral-600"
                />
                {nameError && (
                  <p id={`${id}-name-err`} className="mt-1.5 text-sm text-coral-700">
                    {nameError}
                  </p>
                )}
              </div>

              <fieldset>
                <legend className="font-caps text-[0.6rem] tracking-[0.28em] text-wine-700 uppercase">
                  You are <span className="normal-case tracking-normal opacity-60">(optional)</span>
                </legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {RELATIONS.map((r) => {
                    const selected = relation === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setRelation(selected ? "" : r)}
                        className={cn(
                          "rounded-full px-4 py-2 font-caps text-[0.56rem] tracking-[0.22em] uppercase transition-colors",
                          selected
                            ? "bg-wine-800 text-ivory-50"
                            : "bg-ivory-200/80 text-wine-700 hover:bg-ivory-300",
                        )}
                      >
                        {r}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div>
                <div className="flex items-baseline justify-between">
                  <label htmlFor={`${id}-msg`} className="font-caps text-[0.6rem] tracking-[0.28em] text-wine-700 uppercase">
                    Your wish
                  </label>
                  <span className={cn("text-sm tabular-nums", remaining < 40 ? "text-coral-700" : "text-wine-500/70")}>
                    {remaining}
                  </span>
                </div>
                <textarea
                  id={`${id}-msg`}
                  name="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={WISH_LIMITS.message}
                  rows={5}
                  aria-invalid={Boolean(messageError)}
                  aria-describedby={messageError ? `${id}-msg-err` : undefined}
                  placeholder="Happy anniversary! May your home be filled with…"
                  className="mt-2 w-full resize-none rounded-2xl border border-wine-800/15 bg-ivory-100/60 p-4 text-lg leading-relaxed text-wine-900 transition-colors outline-none placeholder:text-wine-400/60 focus:border-coral-500 focus:bg-ivory-50 aria-[invalid=true]:border-coral-600"
                />
                {messageError && (
                  <p id={`${id}-msg-err`} className="mt-1.5 text-sm text-coral-700">
                    {messageError}
                  </p>
                )}
              </div>
            </div>

            {error && (
              <p role="alert" className="mt-5 rounded-xl bg-coral-500/10 px-4 py-3 text-coral-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={status === "sending"}
              className="mt-8 inline-flex w-full items-center justify-center gap-3 rounded-full bg-wine-800 px-8 py-4 font-caps text-[0.66rem] tracking-[0.3em] text-ivory-50 uppercase shadow-[0_16px_32px_-16px_rgb(54_22_18/0.9)] transition-colors hover:bg-wine-700 disabled:opacity-70"
            >
              {status === "sending" ? (
                <>
                  <SpinnerIcon size={16} /> Sending…
                </>
              ) : (
                <>
                  <SendIcon size={16} /> Send wish
                </>
              )}
            </button>
          </m.form>
        )}
      </AnimatePresence>
    </div>
  );
}
