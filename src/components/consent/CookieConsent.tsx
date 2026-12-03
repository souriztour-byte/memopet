"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { localizePath } from "@/i18n/config";
import { useI18n } from "@/i18n/I18nProvider";
import { currentConsent, subscribeConsent, writeConsent } from "@/lib/analytics/consent";
import { loadMetaPixel, metaPixelId, stopMetaPixel, trackMeta } from "@/lib/analytics/meta-pixel";
import styles from "./CookieConsent.module.css";

/**
 * Asks once for consent to advertising cookies, then loads the Meta Pixel and
 * counts each page view. Renders nothing when no pixel is configured. Accept
 * and Reject are equally easy, as Spain's data protection authority asks.
 */
export function CookieConsent() {
  const { lang, dict } = useI18n();
  const t = dict.consent;
  const pathname = usePathname();
  const consent = useSyncExternalStore(subscribeConsent, currentConsent, () => "unknown" as const);

  useEffect(() => {
    if (consent === "granted") loadMetaPixel();
    else if (consent === "denied") stopMetaPixel();
  }, [consent]);

  useEffect(() => {
    if (metaPixelId) trackMeta("PageView");
  }, [pathname]);

  if (!metaPixelId || consent !== "undecided") return null;

  return (
    <section className={styles.banner} aria-label={t.label}>
      <p>
        {t.message}{" "}
        <Link href={localizePath(lang, "/policies/privacy-policy")}>{t.more}</Link>
      </p>
      <div className={styles.actions}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => writeConsent("denied")}>
          {t.reject}
        </button>
        <button type="button" className="btn btn-gold btn-sm" onClick={() => writeConsent("granted")}>
          {t.accept}
        </button>
      </div>
    </section>
  );
}
