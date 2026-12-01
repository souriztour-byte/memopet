"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { localizePath } from "@/i18n/config";
import { useI18n } from "@/i18n/I18nProvider";
import { rich } from "@/i18n/rich";
import { reopenConsent, setConsent, useConsent } from "@/lib/analytics/consent";
import styles from "./ConsentBanner.module.css";

// False on the server and while hydrating, so the banner never flashes for
// visitors who have already answered.
const noop = () => () => {};
const useHydrated = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

/**
 * Asks before any advertising cookie is set. "Decline" and "Accept" look the
 * same, as Spanish rules (AEPD) require; the banner doesn't block the page.
 */
export function ConsentBanner() {
  const { lang, dict } = useI18n();
  const t = dict.consent;
  const consent = useConsent();
  const hydrated = useHydrated();
  if (!hydrated || consent !== "unknown") return null;

  return (
    <section className={styles.banner} aria-labelledby="consent-title" role="region">
      <h2 id="consent-title" className={styles.title}>
        {t.title}
      </h2>
      <p className={styles.text}>
        {rich(t.text, {
          privacy: (
            <Link href={localizePath(lang, "/policies/privacy-policy")} className="text-link">
              {t.privacy}
            </Link>
          ),
        })}
      </p>
      <div className={styles.actions}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConsent("denied")}>
          {t.decline}
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConsent("granted")}>
          {t.accept}
        </button>
      </div>
    </section>
  );
}

/** Footer link that shows the banner again, so visitors can change their answer. */
export function CookieSettingsButton({ className }: { className?: string }) {
  const { dict } = useI18n();
  return (
    <button type="button" className={className} onClick={reopenConsent}>
      {dict.consent.settings}
    </button>
  );
}
