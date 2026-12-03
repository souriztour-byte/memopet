/**
 * The visitor's answer to the cookie banner, kept in this browser only. Read it
 * with `useSyncExternalStore(subscribeConsent, currentConsent, () => "unknown")`.
 */

export type Consent = "granted" | "denied" | "undecided" | "unknown";

const KEY = "mimipets:cookie-consent";
const EVENT = "mimipets:consent";
/** The latest answer in this tab, for browsers that block storage. */
let memory: "granted" | "denied" | null = null;

/** The stored answer; "undecided" before one is given. */
function readConsent(): Consent {
  try {
    const value = window.localStorage.getItem(KEY);
    return value === "granted" || value === "denied" ? value : "undecided";
  } catch {
    return "undecided";
  }
}

/** Saves the answer; `null` forgets it so the banner shows again. */
export function writeConsent(value: "granted" | "denied" | null) {
  memory = value;
  try {
    if (value) window.localStorage.setItem(KEY, value);
    else window.localStorage.removeItem(KEY);
  } catch {
    // Private mode or blocked storage: the answer lasts until the page is left.
  }
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeConsent(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Like `readConsent`, but also remembers an answer when storage is blocked. */
export const currentConsent = (): Consent => {
  const stored = readConsent();
  return stored === "undecided" && memory ? memory : stored;
};

/** Opens the cookie banner again (footer "Cookie settings"). */
export const reopenConsent = () => writeConsent(null);
