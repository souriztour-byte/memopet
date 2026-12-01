"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useConsent } from "@/lib/analytics/consent";
import { rememberCampaign, startPixel, stopPixel, trackPageView } from "@/lib/analytics/meta";

/**
 * Starts the Meta Pixel once the visitor accepts cookies (and stops it if they
 * change their mind), and counts a page view on every page they open.
 * Render it only when a pixel ID is set.
 */
export function MetaPixel() {
  const consent = useConsent();
  const pathname = usePathname();

  useEffect(() => {
    // "unknown" (not answered yet, or while the page loads): wait, keeping any
    // events from this page for when the visitor accepts.
    if (consent === "unknown") return;
    if (consent === "denied") {
      stopPixel();
      return;
    }
    startPixel();
    rememberCampaign();
    trackPageView();
  }, [consent, pathname]);

  return null;
}
