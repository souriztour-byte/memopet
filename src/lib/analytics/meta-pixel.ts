/**
 * Meta Pixel (Facebook / Instagram ads). Turned on by NEXT_PUBLIC_META_PIXEL_ID
 * and loaded only after the visitor accepts cookies (CookieConsent.tsx), as EU
 * law requires. Shopping events are queued until the visitor decides: sent if
 * they accept, dropped if they refuse. Purchases are tracked on Shopify's
 * checkout by Shopify's "Facebook & Instagram" app, not here.
 */

/** Set when the shop has a Meta Pixel; `null` turns the pixel and the cookie banner off. */
export const metaPixelId = (() => {
  const id = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim();
  return id && /^\d{5,20}$/.test(id) ? id : null;
})();

type Params = Record<string, unknown>;
type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: Fbq;
  loaded: boolean;
  version: string;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

/** Standard events this shop sends, see developers.facebook.com/docs/meta-pixel/reference. */
export type MetaEvent = "PageView" | "ViewContent" | "AddToCart" | "InitiateCheckout";

let loaded = false;
/** The visitor said no: nothing is kept or sent until they say yes. */
let refused = false;
let pending: [MetaEvent, Params | undefined][] = [];

/** Meta's loader snippet, written out: a queueing `fbq` stub, then fbevents.js. */
function installFbq() {
  if (window.fbq) return;
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as Fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  window.fbq = fbq;
  window._fbq ??= fbq;
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);
}

/** Loads the pixel (once) and sends the events that waited for consent. */
export function loadMetaPixel() {
  if (!metaPixelId) return;
  refused = false;
  if (loaded) {
    window.fbq?.("consent", "grant");
    return;
  }
  installFbq();
  window.fbq?.("init", metaPixelId);
  loaded = true;
  for (const [event, params] of pending) window.fbq?.("track", event, params);
  pending = [];
}

/** The visitor refused, or took back, consent: forget waiting events and stop sending. */
export function stopMetaPixel() {
  refused = true;
  pending = [];
  if (loaded) window.fbq?.("consent", "revoke");
}

/** Sends an event now, or keeps it until the visitor decides about cookies. */
export function trackMeta(event: MetaEvent, params?: Params) {
  if (!metaPixelId || refused) return;
  if (loaded) window.fbq?.("track", event, params);
  else if (pending.length < 20) pending.push([event, params]);
}

/** "gid://shopify/ProductVariant/123" → "123", the id Shopify's catalog uses. */
export const metaContentId = (gid: string) => gid.split("/").pop() ?? gid;
