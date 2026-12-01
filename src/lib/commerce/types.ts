/**
 * Store-agnostic data shapes. Both the Shopify provider and the local demo
 * catalog return these, so pages never talk to Shopify types directly.
 */

export type Money = {
  amount: string;
  currencyCode: string;
};

export type Image = {
  url: string;
  altText: string | null;
  width: number | null;
  height: number | null;
  /** Shown under the photo on the product page, e.g. that it is an AI illustration. */
  note?: string | null;
};

/** Built-in SVG art from the prototype, used when a product has no photo. */
export type Illustration = "care" | "beds" | "sofa" | "sleeping-bag" | "toys" | "collars";

export type SelectedOption = {
  name: string;
  value: string;
};

export type ProductOption = {
  name: string;
  values: string[];
};

export type ProductVariant = {
  id: string;
  title: string;
  availableForSale: boolean;
  selectedOptions: SelectedOption[];
  price: Money;
  compareAtPrice: Money | null;
  image: Image | null;
};

export type ProductSummary = {
  id: string;
  handle: string;
  title: string;
  availableForSale: boolean;
  featuredImage: Image | null;
  priceRange: { minVariantPrice: Money; maxVariantPrice: Money };
  /** Small label on the card, e.g. "Best seller" (Shopify tag `badge:…`). */
  badge: string | null;
  /** Who the product is for, e.g. "Cat & dog" (Shopify tag `pet:…`). */
  petType: string | null;
  illustration: Illustration;
  tile: "t1" | "t2" | "t3";
  /** Set when the product can be added straight from a card. */
  singleVariantId: string | null;
  updatedAt: string | null;
  /** Options and variants, so cards can show colour swatches and add to cart. */
  options: ProductOption[];
  variants: ProductVariant[];
};

/** A photo or video in the product gallery (Shopify product media). */
export type ProductVideo = {
  /** Playable sources for a video uploaded to Shopify. */
  sources: { url: string; mimeType: string }[];
  /** YouTube or Vimeo embed address for an external video. */
  embedUrl: string | null;
  poster: Image | null;
  alt: string | null;
};

export type Product = ProductSummary & {
  description: string;
  descriptionHtml: string;
  images: Image[];
  videos: ProductVideo[];
  seo: { title: string | null; description: string | null };
  vendor: string | null;
};

export type Collection = {
  id: string;
  handle: string;
  title: string;
  description: string;
  image: Image | null;
  seo: { title: string | null; description: string | null };
};

export type CartLine = {
  id: string;
  quantity: number;
  cost: { totalAmount: Money; amountPerQuantity: Money };
  merchandise: {
    id: string;
    title: string;
    selectedOptions: SelectedOption[];
    image: Image | null;
    product: {
      id: string;
      handle: string;
      title: string;
      illustration: Illustration;
      tile: "t1" | "t2" | "t3";
    };
  };
};

/** A discount taken off the whole cart: an automatic one (by title) or a code. */
export type CartDiscount =
  | { kind: "automatic"; title: string; amount: Money }
  | { kind: "code"; code: string; amount: Money };

export type Cart = {
  id: string | null;
  /** Shopify-hosted checkout. `null` in demo mode. */
  checkoutUrl: string | null;
  totalQuantity: number;
  /** `totalAmount` is after discounts, before shipping. */
  cost: { subtotalAmount: Money; totalAmount: Money };
  discounts: CartDiscount[];
  lines: CartLine[];
};

export type ProductSort = "featured" | "best-selling" | "price-asc" | "price-desc" | "newest";

export type ProductQuery = {
  query?: string;
  sort?: ProductSort;
  collection?: string;
  limit?: number;
};

export type PolicyHandle =
  | "shipping-policy"
  | "refund-policy"
  | "privacy-policy"
  | "terms-of-service";

export type ShopPolicy = {
  handle: PolicyHandle;
  title: string;
  /** HTML body as written in Shopify admin → Settings → Policies. */
  body: string;
};
