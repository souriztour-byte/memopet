/**
 * Store-wide settings. Business facts (contact details, legal entity) come
 * from the shop owner, never invented: the email they gave is set here, the
 * rest come from environment variables. When a value is missing the UI says
 * "Coming soon" instead. Interface text lives in `src/i18n/dictionaries`.
 */

const clean = (value: string | undefined) => {
  const v = value?.trim();
  return v ? v : null;
};

// Set by the host on every build, without "https://": Vercel's production
// domain, or the public domain of a Railway service.
const hostDomain =
  clean(process.env.VERCEL_PROJECT_PRODUCTION_URL) ?? clean(process.env.RAILWAY_PUBLIC_DOMAIN);

const instagramHandle = clean(process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE)?.replace(/^@/, "") ?? null;

export const siteConfig = {
  name: "MimiPets",
  /**
   * Public address used for canonical links, the sitemap and robots.txt. Set
   * NEXT_PUBLIC_SITE_URL; otherwise it falls back to the host's domain (Vercel's
   * production domain, or the Railway service's public domain).
   */
  url:
    clean(process.env.NEXT_PUBLIC_SITE_URL) ??
    (hostDomain ? `https://${hostDomain}` : "http://localhost:3000"),
  /** Handle of the hero product (the paw washer) — match it to the Shopify product handle. */
  featuredProductHandle:
    clean(process.env.NEXT_PUBLIC_FEATURED_PRODUCT_HANDLE) ?? "silicone-paw-washer",

  contact: {
    /** The shop's email, given by the owner; NEXT_PUBLIC_SUPPORT_EMAIL replaces it. */
    email: clean(process.env.NEXT_PUBLIC_SUPPORT_EMAIL) ?? "hello@mimipets.shop",
    instagram: instagramHandle
      ? { handle: `@${instagramHandle}`, url: `https://www.instagram.com/${instagramHandle}/` }
      : null,
  },

  legal: {
    businessName: clean(process.env.NEXT_PUBLIC_LEGAL_BUSINESS_NAME),
    businessAddress: clean(process.env.NEXT_PUBLIC_LEGAL_BUSINESS_ADDRESS),
  },

  /**
   * Advertising. With NEXT_PUBLIC_META_PIXEL_ID set, the site shows a cookie
   * banner and, only once a visitor accepts, loads the Meta Pixel (Facebook
   * and Instagram ads). Without it there is no banner and no tracking at all.
   * See docs/ADS.md.
   */
  ads: {
    metaPixelId: clean(process.env.NEXT_PUBLIC_META_PIXEL_ID)?.replace(/\D/g, "") || null,
    /**
     * Country in the product IDs of the catalog that Shopify's Facebook &
     * Instagram app sends to Meta ("shopify_ES_<product>_<variant>"), so pixel
     * events match catalog products.
     */
    catalogCountry: clean(process.env.NEXT_PUBLIC_META_CATALOG_COUNTRY)?.toUpperCase() ?? "ES",
  },
} as const;

/** Header navigation; labels come from `dict.nav`. */
export const navLinks = [
  { href: "/shop", key: "shop" },
  { href: "/collections", key: "collections" },
  { href: "/quiz", key: "quiz" },
  { href: "/how-to-order", key: "howToOrder" },
  { href: "/faq", key: "faq" },
  { href: "/contact", key: "contact" },
] as const;

/**
 * The site's look: "dark" is black & gold, "light" is white & gold, "sand" is
 * warm beige. The palettes live in src/app/globals.css; switch here.
 */
export const look: "dark" | "light" | "sand" | "mocha" | "day" = "day";
/** Browser-bar and home-screen colour for each look. */
export const lookColor = { dark: "#0F0E0D", light: "#FAF8F4", sand: "#F1EEE9", mocha: "#FBF6EE", day: "#FDF1E4" } as const;
