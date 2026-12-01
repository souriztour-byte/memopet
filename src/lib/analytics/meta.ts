"use client";

import type { Cart, Money, Product, ProductVariant } from "@/lib/commerce/types";
import { siteConfig } from "@/lib/config";

/**
 * The Meta Pixel (Facebook & Instagram ads), loaded only after the visitor
 * accepts the cookie banner. The storefront sends what happens on this site:
 * PageView, ViewContent, AddToCart, InitiateCheckout and Lead. Purchases
 * happen on Shopify's checkout, so the Purchase event comes from Shopify's
 * "Facebook & Instagram" app, set to the same pixel (see docs/ADS.md).
 */

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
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

const { metaPixelId: pixelId, catalogCountry } = siteConfig.ads;

/** True while the visitor has accepted and the pixel is set. */
let active = false;

/**
 * Events from before the pixel started: on the first page load, the page's
 * own events (e.g. ViewContent) run before the pixel starts, and a visitor may
 * accept cookies after the page opened. Sent once it starts; dropped on Decline.
 */
let pending: [string, Record<string, unknown> | undefined][] = [];

/** Meta's standard loader, written out: queue calls until fbevents.js arrives. */
export function startPixel() {
  if (!pixelId || active) return;
  active = true;
  if (window.fbq) {
    // Accepted again after declining in this visit.
    window.fbq("consent", "grant");
    return;
  }
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as Fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  window.fbq = fbq;
  window._fbq = fbq;

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);

  fbq("init", pixelId);
}

/** Stops sending events and removes Meta's cookies after "Decline". */
export function stopPixel() {
  pending = [];
  if (!active) return;
  active = false;
  window.fbq?.("consent", "revoke");
  const host = window.location.hostname;
  const domains = ["", host, `.${host.split(".").slice(-2).join(".")}`];
  for (const name of ["_fbp", "_fbc"]) {
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ""}`;
    }
  }
  try {
    sessionStorage.removeItem(CAMPAIGN_KEY);
  } catch {}
}

function track(event: string, params?: Record<string, unknown>) {
  if (!active || !window.fbq) {
    if (pixelId && pending.length < 10) pending.push([event, params]);
    return;
  }
  window.fbq("track", event, params);
}

/** Counts the page view, then sends the events that were waiting for the pixel. */
export function trackPageView() {
  track("PageView");
  const waiting = pending;
  pending = [];
  for (const [event, params] of waiting) track(event, params);
}

/** Last part of a Shopify ID: "gid://shopify/ProductVariant/123" → "123". */
const numericId = (gid: string) => gid.split("/").pop() ?? gid;
const isShopifyId = (gid: string) => gid.startsWith("gid://shopify/");

/**
 * The ID Shopify's Facebook & Instagram app gives each variant in the Meta
 * catalog, so events line up with catalog products. Demo products (no Shopify
 * IDs) fall back to the variant ID.
 */
function contentId(productId: string, variantId: string) {
  if (!isShopifyId(productId) || !isShopifyId(variantId)) return variantId;
  return `shopify_${catalogCountry}_${numericId(productId)}_${numericId(variantId)}`;
}

const amount = (money: Money) => Math.round(Number(money.amount) * 100) / 100;

export function trackViewContent(product: Product, variant: ProductVariant | null) {
  const price = variant?.price ?? product.priceRange.minVariantPrice;
  track("ViewContent", {
    content_type: "product",
    content_ids: variant ? [contentId(product.id, variant.id)] : [],
    content_name: product.title,
    value: amount(price),
    currency: price.currencyCode,
  });
}

/** After a successful add: reads the line from the updated cart. */
export function trackAddToCart(cart: Cart, merchandiseId: string, quantity: number) {
  const line = cart.lines.find((l) => l.merchandise.id === merchandiseId);
  if (!line) return;
  const unit = line.cost.amountPerQuantity;
  track("AddToCart", {
    content_type: "product",
    content_ids: [contentId(line.merchandise.product.id, merchandiseId)],
    content_name: line.merchandise.product.title,
    contents: [{ id: contentId(line.merchandise.product.id, merchandiseId), quantity }],
    value: Math.round(amount(unit) * quantity * 100) / 100,
    currency: unit.currencyCode,
  });
}

export function trackInitiateCheckout(cart: Cart) {
  const contents = cart.lines.map((l) => ({
    id: contentId(l.merchandise.product.id, l.merchandise.id),
    quantity: l.quantity,
  }));
  track("InitiateCheckout", {
    content_type: "product",
    content_ids: contents.map((c) => c.id),
    contents,
    num_items: cart.totalQuantity,
    value: amount(cart.cost.totalAmount),
    currency: cart.cost.totalAmount.currencyCode,
  });
}

/** Joined the MimiPets Club (the welcome-code email list). */
export const trackLead = () => track("Lead");

/* ─── Campaign tags ────────────────────────────────────────────────────── */

const CAMPAIGN_KEY = "mimipets.campaign";
const CAMPAIGN_PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

/**
 * Remembers the ad's utm_… tags from the page the visitor landed on (for this
 * visit only), so they can be passed on to Shopify's checkout and the sale
 * shows up under the right campaign in Shopify's reports. Only with consent.
 */
export function rememberCampaign() {
  if (!active) return;
  const params = new URLSearchParams(window.location.search);
  const tags = CAMPAIGN_PARAMS.flatMap((key) => {
    const value = params.get(key)?.slice(0, 100);
    return value ? [[key, value] as const] : [];
  });
  if (!tags.length) return;
  try {
    sessionStorage.setItem(CAMPAIGN_KEY, JSON.stringify(Object.fromEntries(tags)));
  } catch {}
}

/** The checkout address with the remembered utm_… tags added. */
export function withCampaign(url: string) {
  if (!active) return url;
  try {
    const tags = JSON.parse(sessionStorage.getItem(CAMPAIGN_KEY) ?? "null") as Record<
      string,
      unknown
    > | null;
    if (!tags) return url;
    const out = new URL(url);
    for (const key of CAMPAIGN_PARAMS) {
      const value = tags[key];
      if (typeof value === "string" && !out.searchParams.has(key)) out.searchParams.set(key, value);
    }
    return out.toString();
  } catch {
    return url;
  }
}
