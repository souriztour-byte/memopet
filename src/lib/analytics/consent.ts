"use client";

import { useSyncExternalStore } from "react";

/**
 * The visitor's answer to the cookie banner, kept in this browser only.
 * "unknown" until they answer (and on the server); the answer is asked again
 * after a year, as the Spanish data-protection authority (AEPD) recommends.
 */
export type Consent = "granted" | "denied" | "unknown";

const KEY = "mimipets.consent.v1";
const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;
const EVENT = "mimipets:consent";

// Fallback when storage is blocked, so an answer at least lasts this visit.
let memory: Consent | null = null;

function read(): Consent {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return "unknown";
    const saved = JSON.parse(raw) as { value?: unknown; at?: unknown };
    const at = typeof saved.at === "number" ? saved.at : 0;
    if (Date.now() - at > MAX_AGE_MS) return "unknown";
    return saved.value === "granted" || saved.value === "denied" ? saved.value : "unknown";
  } catch {
    // Storage blocked (private mode, strict settings): ask again each visit.
    return "unknown";
  }
}

/** Saves an answer, or clears it with "unknown" so the banner shows again. */
export function setConsent(value: Consent) {
  try {
    if (value === "unknown") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, JSON.stringify({ value, at: Date.now() }));
    memory = null;
  } catch {
    // Not saved: the answer still holds until the page is closed.
    memory = value;
  }
  window.dispatchEvent(new Event(EVENT));
}

const snapshot = () => memory ?? read();

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) onChange();
  };
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function useConsent(): Consent {
  return useSyncExternalStore(subscribe, snapshot, () => "unknown");
}

/** Opens the banner again (the footer's "Cookies" link). */
export function reopenConsent() {
  setConsent("unknown");
}
