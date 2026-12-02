# MimiPets — headless Shopify storefront

A Next.js storefront for **MimiPets** (“Little things. Happier pets.” / “Pequeños detalles.
Mascotas más felices.”), first built from the `mimopets_4.html` prototype and now in a
"One good day" look (`look = "day"` in `src/lib/config.ts`, palettes in
`src/app/globals.css`): the home page follows a pet's day from sunrise to lights out, each
product in its moment. Headings and the MimiPets wordmark use Cormorant Garamond; text,
prices, buttons and the small labels use Inter. See `docs/MOTION.md` for the scroll story. Products,
prices, the cart and checkout come from Shopify through the **Storefront API**. The site is in
**English and Spanish**. The share-preview images (`src/lib/og/frame.tsx`) still use the
prototype's purple and pink.

- **Next.js 16** (App Router, React 19, TypeScript), plain CSS with CSS Modules — no UI framework.
- **Shopify Storefront API** (GraphQL) for catalog, collections, cart and store policies.
  Checkout runs on Shopify’s hosted checkout.
- **Two languages**: every page exists at `/en/…` and `/es/…`, with an EN | ES switch in the header.
- **Demo mode**: with no Shopify credentials the site runs on a local catalog of the shop’s four
  products (`src/lib/demo/catalog.ts`, photos in `public/photos/`), so you can develop and
  review it before connecting a store.

## Pages

Every page is its own route, in each language (`/en/shop`, `/es/shop`, …):

| Route | What it is |
| --- | --- |
| `/{lang}` | Home: hero, categories, best sellers, how to order, FAQ highlights |
| `/{lang}/shop` | All products, with search (`?q=`), sort (`?sort=`) and category filter (`?category=`) |
| `/{lang}/collections` | All categories |
| `/{lang}/collections/[handle]` | One category and its products |
| `/{lang}/products/[handle]` | Product page: photos, options, quantity, add to cart, delivery facts |
| `/{lang}/cart` | Full cart page (there is also a slide-out cart drawer on every page) |
| `/{lang}/how-to-order` | Ordering steps and what happens after you order |
| `/{lang}/faq` | Frequently asked questions, grouped by topic (with FAQPage structured data) |
| `/{lang}/contact` | Email and Instagram (shows “Coming soon” until configured) |
| `/{lang}/policies` | Index of store policies |
| `/{lang}/policies/shipping-policy` | Shipping policy |
| `/{lang}/policies/refund-policy` | Returns & refunds |
| `/{lang}/policies/privacy-policy` | Privacy policy |
| `/{lang}/policies/terms-of-service` | Terms of service |

Plus `sitemap.xml` (both languages, with hreflang links), `robots.txt`, a 404 page per language
and `/api/revalidate` for Shopify webhooks.

**Share images**: every page has a generated preview image for WhatsApp, Instagram, Facebook
and others, in its own language. Product pages show the product's photo (or drawing), name and
price; see `opengraph-image.tsx` and `src/lib/og/`. There is also an iPhone home-screen icon
(`src/app/apple-icon.tsx`) and a web manifest.

## Languages

- **URLs**: `es` and `en` prefixes. Spanish is the main language: a visit without a prefix
  (`/`, or an old link such as `/shop`) is redirected to the same page in Spanish, on every
  device. That redirect lives in `src/proxy.ts`. No language cookie is set.
- **Switching**: the ES | EN switch (header, or the Menu on phones) opens the same page in the
  other language and keeps any search. The cart stays the same; product names in it follow the
  language.
- **Interface text**: `src/i18n/dictionaries/en.ts` and `es.ts`. TypeScript checks that both
  have the same keys.
- **Long-form copy**: the FAQ and the four policies are written per language in
  `src/content/faq/{en,es}.tsx` and `src/content/policies/{en,es}/`.
- **Formatting**: prices are in euros, in each language’s format (`€15` / `15 €`), and dates too
  (“6 October 2026” / “6 de octubre de 2026”).
- **SEO**: each page has `<html lang>`, a canonical URL, `hreflang` alternates (with
  `x-default` → English) and `og:locale`.
- **Adding a language**: add it to `src/i18n/config.ts`, add a dictionary, and add FAQ and
  policy versions. TypeScript then lists anything still missing.

## Getting started

```bash
npm install
cp .env.example .env.local   # optional — leave Shopify empty for demo mode
npm run dev                  # http://localhost:3000 → /en or /es
```

Other scripts: `npm run build`, `npm start`, `npm run lint`, `npm run typecheck`.

## Going live on mimipets.shop

The site is hosted on **Railway**, which runs it as a Node.js server (`npm run build`, then
`npm start` on the port Railway gives it). The domain stays registered at **GoDaddy**; its DNS
runs on **Cloudflare** (free), because GoDaddy can't point the bare domain (`mimipets.shop`)
at a Railway address.

1. **Deploy.** Sign in at railway.com with GitHub. Choose *New Project → Deploy from GitHub
   repo → souriztour-byte/memopet*. Railway detects Next.js, builds `main` and deploys again
   on every push.
2. **Variables.** In the service, open *Variables* and add the ones from `.env.example` you use
   (the Shopify domain and token, the webhook secret, the `NEXT_PUBLIC_…` details), plus
   `NEXT_PUBLIC_SITE_URL=https://mimipets.shop`. `NEXT_PUBLIC_…` values are built into the
   pages, so redeploy after changing one.
3. **Try it.** *Settings → Networking → Generate Domain* gives a `….up.railway.app` address.
   Check the shop there: products, cart and checkout.
4. **Move DNS to Cloudflare.** Add `mimipets.shop` to a free Cloudflare account; it copies the
   existing records. At GoDaddy (*My Products → mimipets.shop → DNS → Nameservers → Change*),
   enter the two Cloudflare nameservers. Leave any MX records alone; they handle email.
5. **Add the domain on Railway.** *Settings → Networking → Custom Domain*: add `mimipets.shop`,
   then `www.mimipets.shop`. For each, Railway shows a **CNAME** and a **TXT** record. Add them in
   Cloudflare (*DNS → Records*), with the proxy (orange cloud) turned **off** (*DNS only*).
   Delete the old records that pointed at Vercel (the `@` A records and the `www` CNAME).
6. **Wait.** Railway marks each domain as verified and sets up HTTPS on its own, usually within
   minutes, at most 48 hours. Pages asked for on `www.` redirect to `mimipets.shop`
   (`src/proxy.ts`).
7. **Retire Vercel** once `https://mimipets.shop` works from Railway: remove the domain from the
   Vercel project, then delete or pause the project.

The site works behind any proxy: redirects use the address the visitor asked for
(`X-Forwarded-Host`/`-Proto`), and `NEXT_PUBLIC_SITE_URL` sets the address used in the
sitemap, robots.txt and canonical links. Without it, the site falls back to the host's own
domain (Railway's public domain, or Vercel's production domain).

**Plan:** Railway charges for usage; its *Hobby* plan includes a monthly amount of usage.

**Checkout domain (once Shopify is connected):** Shopify's hosted checkout opens on
`*.myshopify.com` by default. To run it on your own domain:
1. In Shopify admin, go to *Settings → Domains → Connect existing domain* and add
   `checkout.mimipets.shop`.
2. At GoDaddy, add the CNAME record Shopify shows.
3. Back in Shopify, set that domain's *Target* to *Online Store* and its type to *Primary*.

Only that subdomain points to Shopify. `mimipets.shop` itself stays on Railway.

## Connecting Shopify

1. In Shopify admin, install the **Headless** sales channel and create a storefront. You can also
   create a custom app with Storefront API access.
2. Copy the **public Storefront API access token** into `.env.local`, and set your store domain:
   ```
   SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
   SHOPIFY_STOREFRONT_ACCESS_TOKEN=...
   ```
   You can use `SHOPIFY_STOREFRONT_PRIVATE_TOKEN` instead. All Shopify calls run on the server.
   The API version defaults to `2026-07`; override it with `SHOPIFY_STOREFRONT_API_VERSION`.
3. Restart the dev server. Demo mode switches off automatically and checkout goes to Shopify.

### Spanish content in Shopify

The storefront asks Shopify for each page’s language (`@inContext(language: EN | ES)`):

1. Add **Spanish** under *Settings → Languages* and publish it.
2. Translate products, collections and policies, for example with Shopify’s **Translate &
   Adapt** app. Anything not yet translated is shown in the store’s default language.
3. Carts are created in the shopper’s language, so Shopify checkout opens in that language.

### Setting up products in Shopify

These conventions keep the storefront looking like the prototype:

- **Collections**: create `grooming-care` (“Grooming & care”) and `comfort-beds` (“Comfort &
  beds”). They use the shop’s own product photos. Other collections work too; prefix a handle
  with `hidden-` to keep it off the site. Handles stay the same in both languages.
- **Paw washer handle**: the hero and announcement bar link to `silicone-paw-washer`. If your
  product handle is different, set `NEXT_PUBLIC_FEATURED_PRODUCT_HANDLE`.
- **Product tags**:
  - `badge:Best seller` → label on the product card
  - `pet:Cat & dog` → the small “for” line above the title
  - Shopify can’t translate tags, so add Spanish ones too: `badge-es:Más vendido`,
    `pet-es:Gato y perro`. Without them, Spanish pages show the plain `badge:` / `pet:` text.
  - `art:care` / `art:beds` / `art:sofa` / `art:sleeping-bag` / `art:toys` / `art:collars` → illustration shown while a product
    has no photo. It is guessed from the title (English or Spanish) when there is no tag.
- **AI-made images**: start the image’s alt text with “AI-generated illustration of the product
  in use” (Spanish: “Ilustración generada con IA del producto en uso”). The product page then shows
  that sentence as a note under the photo.
- **Policies**: policies written in *Settings → Policies* replace the local drafts automatically,
  one by one, in each language.
- **Demonstration videos**: add a video to the product's media (upload, or a YouTube/Vimeo
  link). The product page shows a "See it in action" section, and the home page shows the paw
  washer's first video.
- **Before & after**: give two of a product's images alt text starting with “Before” and
  “After” (Spanish: “Antes” / “Después”). The product page, and the home page for the paw
  washer, then show a slider comparing them. Nothing shows until both exist.
- **Colour swatches** on product cards come from an option named Colour/Color. Shades for
  each colour name are in `swatchFor` (`src/lib/commerce/presentation.ts`); a new colour shows
  its name until a shade is added there.
- **Quiz**: the product quiz (`/quiz`) suggests sizes from the supplier measurements in
  `src/lib/content/quiz.ts`; update them there if a product's sizes change.

### Offers: shipping, bundle and welcome code

The announcement bar, product pages, cart, FAQ and shipping policy describe three offers set up in
Shopify. Their numbers live in `src/lib/content/offers.ts`; change Shopify and that file together.

- *Settings → Shipping and delivery → General profile*, zone **Spain**: “Standard shipping” €3.90
  up to €39.99, “Free shipping” from €40 (after discounts).
- *Discounts* → **Buy 2, save 10%**: automatic, 2 or more items. The cart shows it under its own
  translated label as long as the title in Shopify stays exactly “Buy 2, save 10%”.
- *Discounts* → code **WELCOME10**: 10% off, once per customer. The sign-up band above the footer
  saves the email in *Customers* as subscribed to marketing, then puts the code on the visitor’s
  cart (and on their next cart, through a cookie).

The two discounts don’t stack with each other; Shopify applies the better one.

### Meta Pixel (Facebook & Instagram ads)

1. In Meta Events Manager, create a pixel (*Data sources → Add → Web*) and copy its ID.
2. Set `NEXT_PUBLIC_META_PIXEL_ID` to that ID (on Railway: *Variables*, then redeploy).
3. With an ID set, the site shows a cookie banner (Aceptar / Rechazar). The pixel loads only after
   the visitor accepts, as Spanish and EU law require. The footer gets a "Cookie settings" link
   to change the answer, and the privacy policy describes the pixel. Without an ID, none of
   this appears.

Events sent from this site (`src/lib/analytics/meta-pixel.ts`):

| Event | When |
| --- | --- |
| `PageView` | Every page |
| `ViewContent` | A product page opens |
| `AddToCart` | A product is added to the cart |
| `InitiateCheckout` | The checkout button is pressed |

Events from before the visitor answers the banner wait, and are sent only if they accept.
**Purchases happen on Shopify's checkout**, so they are tracked there: install Shopify's
**Facebook & Instagram** app and connect the same pixel. That app also sends the product catalog
and server-side events (Conversions API). `content_ids` are the numeric Shopify variant IDs.
Check that they match the catalog's item IDs in *Commerce Manager* before you run catalog
(dynamic) ads. Test with Events Manager → *Test events*.

If the store's privacy policy is written in Shopify admin, it replaces the local one; add the
Meta Pixel paragraph there too.

### Keeping pages fresh

Catalog pages are cached for an hour. For instant updates, add Shopify webhooks for product and
collection create/update/delete. Point them at `https://<your-site>/api/revalidate`, then set
`SHOPIFY_WEBHOOK_SECRET` to the signing secret shown under *Settings → Notifications → Webhooks*.
The route checks each webhook’s HMAC signature before it clears the cache (both languages).

## Store details

Business facts come from the shop owner, never invented. The shop's email,
hello@mimipets.shop (mail for mimipets.shop is handled by Zoho Mail), is set in
`src/lib/config.ts` and shows on the Contact page, in the
footer, the FAQ and the policies. The rest are set here (`NEXT_PUBLIC_SUPPORT_EMAIL` replaces
the email if set):

```
NEXT_PUBLIC_SITE_URL=https://mimipets.shop
NEXT_PUBLIC_SUPPORT_EMAIL=
NEXT_PUBLIC_INSTAGRAM_HANDLE=mimipets
NEXT_PUBLIC_LEGAL_BUSINESS_NAME=...
NEXT_PUBLIC_LEGAL_BUSINESS_ADDRESS=...
```

## Where the content comes from

The site states nothing that isn’t in one of these sources:

| Content | Source |
| --- | --- |
| Colours, fonts, wordmark | The luxury design picked by the shop owner (look “D”), in white & gold or black & gold |
| Illustrations (shown only when a product has no photo), card labels | HTML prototype |
| Product names, card badges | HTML prototype (Silicone Paw Washer, Luxury Cat Sofa Bed, Warming Sleeping Bag Bed); the Paw Washer Cup is named after its listing |
| Product details: materials, measurements, colours, sizes, what’s in the box, photos | Supplier listings (CJ Dropshipping), one per product. The paw washer studio shots are the supplier photos cut out and set on the shop’s cream background; the size charts are redrawn with the listed measurements |
| AI-retouched photos (sofa, sleeping bag bed and Paw Washer Cup studio shots, the sofa and bed lifestyle photos) | The supplier photos, cleaned up with an AI image tool by the shop owner, checked against the originals for shape and colour |
| AI-generated scenes of a dog using each paw washer | Made with an AI image tool by the shop owner; each is labelled “AI-generated illustration” under the photo |
| Retail prices, in euros with VAT included | Proposed by the shop to cover supplier cost and shipping to Spain |
| Ships from China; processing 1–3 days for ~90% of orders; delivery 8–18 days to Spain | Supplier listing, *CJPacket Ordinary* to ES — `src/lib/content/shipping.ts` |
| FAQ and the four policies | Drafted from the facts above, in `src/content/` |
| Spanish text | Translations of the English text — same facts, nothing added |

Supplier costs and supplier SKUs are **not** shown anywhere.

## Before launch — please confirm

- [ ] **Spanish wording.** The Spanish text was translated from the English, not written by a
      native speaker. Have it proofread — especially the policies.
- [ ] **Retail prices.** The four products have proposed prices (€16.90–€44.90). Check them
      against your costs and fees, then set them in Shopify with the store currency set to EUR;
      live prices and currency come from Shopify.
- [ ] **Photos in Shopify.** The product photos are bundled in `public/photos/` for demo mode
      (when you change one, bump `PHOTO_VERSION` in `src/lib/photos.ts` so visitors get it).
      Upload them (or your own) to each product and variant in Shopify. The Silicone Paw Washer
      size chart comes in two versions (`sizes-en.jpg`, `sizes-es.jpg`) because of the decimal
      comma; in Shopify, use the English one or a chart without decimals.
- [ ] **Sizes and sets not listed.** The cat sofa bed also comes in XL and 2XL, and some
      products are sold in multi-piece sets. Only the sizes with published measurements are
      listed; add others in Shopify if you want to sell them.
- [ ] **Delivery estimates for other countries.** Only Spain is known. Add more to
      `src/lib/content/shipping.ts`.
- [ ] **Policies.** The drafts use a 14-day return window (`src/lib/content/policy-settings.ts`)
      and describe EU/UK-style consumer rights. Have them reviewed for your business and markets,
      or write your own in Shopify admin.
- [ ] **Privacy policy vs. analytics.** The privacy policy says the site sets one cart cookie and
      no analytics or advertising cookies, which is true of this code. Update it if you add
      tracking.
- [ ] **Contact details and legal entity** (environment variables above).

## Project structure

```
src/
  proxy.ts                sends language-less URLs to /en or /es
  app/
    [lang]/               every page, one folder per route (layout, 404 and error pages too)
    actions/cart.ts       cart Server Actions
    api/                  cart and revalidate routes
    sitemap.ts, robots.ts
  components/             layout, cart, product, collection, shop, content, brand, art, ui
  content/                faq/{en,es}.tsx, policies/{en,es}/*.tsx — editable copy
  i18n/                   languages, dictionaries, formatting helpers
  lib/
    commerce/             store-agnostic types + entry point (Shopify or demo)
    shopify/              Storefront API client, GraphQL documents, provider
    demo/                 local demo catalog (English and Spanish)
    content/              shipping facts, policy settings, policy resolution
    config.ts             site name, navigation, env-driven store details
```

The cart ID is stored in an httpOnly cookie (`mimi_cart`), and cart changes run as Server
Actions. The cart is capped at 99 per line, like the prototype.
