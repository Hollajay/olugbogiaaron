/**
 * Shared between the server layout (boot script) and the client intro.
 * Deliberately has no "use client" directive so the layout can inline the string.
 */
export const INTRO_STORAGE_KEY = "olugbogi:intro-seen";

export type IntroAttr = "playing" | "done" | "skip";

/** Runs synchronously in <head> before first paint. */
export const INTRO_BOOT_SCRIPT = `(function(){var d=document.documentElement;try{d.setAttribute("data-intro",sessionStorage.getItem("${INTRO_STORAGE_KEY}")?"skip":"playing")}catch(e){d.setAttribute("data-intro","playing")}})();`;

export function readIntroSeen(): boolean {
  try {
    return sessionStorage.getItem(INTRO_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function markIntroSeen() {
  try {
    sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
  } catch {
    // Storage unavailable (private mode); the intro will simply replay.
  }
}

export function setIntroAttr(value: IntroAttr) {
  document.documentElement.setAttribute("data-intro", value);
}
