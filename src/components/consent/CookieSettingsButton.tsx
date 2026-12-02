"use client";

import { reopenConsent } from "@/lib/analytics/consent";
import { metaPixelId } from "@/lib/analytics/meta-pixel";

/** Footer link that shows the cookie banner again, so visitors can change their answer. */
export function CookieSettingsButton({ label, className }: { label: string; className?: string }) {
  if (!metaPixelId) return null;
  return (
    <button type="button" className={className} onClick={reopenConsent}>
      {label}
    </button>
  );
}
