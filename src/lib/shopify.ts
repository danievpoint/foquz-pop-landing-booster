import { heroOrderAttributes } from "./heroExperiment";
import { fixedDiscountRule } from "./discountRules";
import { ONLINE_BUNDLES, ONLINE_STORE_ORIGIN, refreshOnlineBundles } from "@/lib/bundleOnline";
import { toast } from "sonner";
import { getCreator, getDtId } from "./attribution";
import { CAMPAIGN_ONLINE_STORE_GIDS, CAMPAIGN_VARIANT_GIDS } from "@/campaign/config";
import { campaignOrderAttributes, campaignUtmParams } from "@/campaign/attribution";
import watermelonVorteile from "@/assets/foquz_product_image_watermelon_vorteile.png.asset.json";
import watermelonInhaltsstoffe from "@/assets/foquz_product_image_watermelon_inhaltsstoffe.webp.asset.json";
import blueberryVorteile from "@/assets/foquz_product_image_blueberry_vorteile.png.asset.json";
import blueberryInhaltsstoffe from "@/assets/foquz_product_image_blueberry_inhaltsstoffe.webp.asset.json";


const SHOPIFY_API_VERSION = '2025-07';
export const SHOPIFY_STORE_PERMANENT_DOMAIN = 'foquz-pop-landing-booster-xb8ca.myshopify.com';
const SHOPIFY_STOREFRONT_URL = `https://${SHOPIFY_STORE_PERMANENT_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`;
const SHOPIFY_STOREFRONT_TOKEN = '8aca74773e74c1661173fb980846444a';

export async function storefrontApiRequest(query: string, variables: Record<string, unknown> = {}) {
  const response = await fetch(SHOPIFY_STOREFRONT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': SHOPIFY_STOREFRONT_TOKEN,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (response.status === 402) {
    toast.error("Shopify: Payment required", {
      description: "Shopify API access requires an active billing plan.",
    });
    return;
  }

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  if (data.errors) {
    throw new Error(`Shopify error: ${data.errors.map((e: { message: string }) => e.message).join(', ')}`);
  }
  return data;
}

const PRODUCTS_AVAILABILITY_QUERY = `
  query GetProductsAvailability($first: Int!) {
    products(first: $first) {
      edges {
        node {
          id
          title
          availableForSale
        }
      }
    }
  }
`;

export interface ProductAvailability {
  title: string;
  availableForSale: boolean;
}

export async function fetchProductsAvailability(): Promise<ProductAvailability[]> {
  try {
    const data = await storefrontApiRequest(PRODUCTS_AVAILABILITY_QUERY, { first: 50 });
    if (!data?.data?.products?.edges) return [];
    return data.data.products.edges.map((edge: { node: { title: string; availableForSale: boolean } }) => ({
      title: edge.node.title,
      availableForSale: edge.node.availableForSale,
    }));
  } catch (error) {
    console.error('Failed to fetch product availability:', error);
    return [];
  }
}

// Numerische Shopify-PRODUKT-IDs (nicht Varianten) – u.a. für Loox
export const SHOPIFY_PRODUCT_ID_BY_HANDLE: Record<string, string> = {
  "double-punch": "11569663017302",
  "six-pack-splash": "11569664819542",
  "melonberry-fruit-bash": "11569665474902",
  "squad-bundle": "11298415771990",
  "vorrats-bundle": "11298415837526",
  "peach-party": "10276794335574",
  "thai-style": "10276796301654",
  "lemon-breezy": "10276796399958",
  "starter-bundle": "10276796498262",
  "watermelon-flex": "11265797292374",
  "blueberry-flow": "11265796211030",
  "6er-vorrats-set": "11285827944790",
};

// Map local cart item IDs to Shopify ProductVariant GIDs
export const VARIANT_GID_BY_ID: Record<string, string> = {
  "double-punch": "gid://shopify/ProductVariant/57254977831254",
  "six-pack-splash": "gid://shopify/ProductVariant/57254989365590",
  "melonberry-fruit-bash": "gid://shopify/ProductVariant/57254993985878",
  "classic-vorrat": "gid://shopify/ProductVariant/56418685976918",
  // Product names (used in ProductGrid/ProductDetail)
  "PEACH PARTY": "gid://shopify/ProductVariant/52867405513046",
  "THAI STYLE": "gid://shopify/ProductVariant/52867410788694",
  "LEMON BREEZY": "gid://shopify/ProductVariant/52867411738966",
  "WATERMELON FLEX": "gid://shopify/ProductVariant/55343195816278",
  "BLUEBERRY FLOW": "gid://shopify/ProductVariant/55343191359830",
  // Bundle IDs (used in CartContext default and ProductDetail)
  // Bundles: komponentenbasierte Produkte aus der Shopify-Bundles-App (Bestand wird je Sorte abgezogen).
  // Alte, ungetrackte Bundle-Varianten werden bewusst nicht mehr verwendet; gespeicherte
  // Warenkörbe behalten ihre lokalen IDs und zeigen dadurch automatisch auf die neuen Varianten.
  "bundle": "gid://shopify/ProductVariant/55628113117526",
  "starter-bundle": "gid://shopify/ProductVariant/55628113117526",
  "6er-vorrats-set": "gid://shopify/ProductVariant/55425602879830",
  "squad-bundle": "gid://shopify/ProductVariant/55628142707030",
  "vorrats-bundle": "gid://shopify/ProductVariant/55628181274966",
  // Neue feste Bundles (Warenkorb-ID = Bundle-Handle) → echte Shopify-Komponentenbundles.
  "classic-squad": "gid://shopify/ProductVariant/56418657173846",
  "classic-starter": "gid://shopify/ProductVariant/56418593505622",
  "fruit-punch": "gid://shopify/ProductVariant/55628113117526",
  "fresh-flash": "gid://shopify/ProductVariant/55628142707030",
  "family-first": "gid://shopify/ProductVariant/55628181274966",
  // Prio-Versand – wird über den Toggle im Warenkorb zugebucht
  "prio-versand": "gid://shopify/ProductVariant/55430739493206",
  // Gratis-Zugaben – werden ausschließlich automatisch zum Power Bundle gelegt
  "gift-nasenstripes": "gid://shopify/ProductVariant/55135961514326",
  "gift-sticker": "gid://shopify/ProductVariant/55135962988886",
  // Kampagnen-Bundles Dez. 2026 (nur sobald die Produkte angelegt und in src/campaign/config.ts eingetragen sind)
  ...CAMPAIGN_VARIANT_GIDS,
};

const ALLOCATION_FIELDS = `
  discountedAmount { amount }
  ... on CartAutomaticDiscountAllocation { title }
  ... on CartCodeDiscountAllocation { code }
  ... on CartCustomDiscountAllocation { title }
`;

const CART_CREATE_MUTATION = `
  mutation cartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart {
        id
        checkoutUrl
        totalQuantity
        cost {
          subtotalAmount { amount currencyCode }
          totalAmount { amount currencyCode }
        }
        discountCodes { code applicable }
        discountAllocations { ${ALLOCATION_FIELDS} }
        lines(first: 100) { edges { node { quantity merchandise { ... on ProductVariant { id } } cost { totalAmount { amount } } discountAllocations { ${ALLOCATION_FIELDS} } } } }
      }
      userErrors { field message }
    }
  }
`;

const CART_QUERY = `
  query cart($id: ID!) {
    cart(id: $id) { id totalQuantity }
  }
`;

export interface CheckoutLine {
  variantId: string;
  quantity: number;
  attributes?: Array<{ key: string; value: string }>;
}

/** Ein von Shopify tatsächlich zugeordneter Rabatt, getrennt nach Herkunft. */
export interface DiscountLine {
  kind: "automatic" | "code";
  label: string;
  amount: number;
}

export interface ShopifyCheckout {
  url: string;
  cartId: string;
  discountedSubtotal: number | null;
  discountApplicable: boolean;
  discounts: DiscountLine[];
  quantityMismatch?: boolean;
  /** Warenwert nach allen Rabatten ohne Prio-Versand, aus Shopifys Zeilenkosten; null wenn nicht belegbar. */
  merchandiseValue?: number | null;
}

type RawAllocation = { discountedAmount?: { amount?: string }; title?: string; code?: string };

/**
 * Summiert Shopify-Allokationen (Positions- und Warenkorb-Ebene) je Rabatt.
 * Automatische Rabatte (z.B. "5er Set") und Codes (z.B. DROP20) bleiben getrennt;
 * unbekannte Codes erscheinen mit ihrem echten Shopify-Betrag.
 */
export function parseDiscountAllocations(cart: {
  discountAllocations?: RawAllocation[];
  lines?: { edges?: Array<{ node?: { discountAllocations?: RawAllocation[] } }> };
} | null | undefined): DiscountLine[] {
  const all: RawAllocation[] = [
    ...(cart?.discountAllocations ?? []),
    ...(cart?.lines?.edges ?? []).flatMap((e) => e.node?.discountAllocations ?? []),
  ];
  const map = new Map<string, DiscountLine>();
  for (const a of all) {
    const amount = parseFloat(a.discountedAmount?.amount ?? "");
    if (!Number.isFinite(amount) || amount <= 0) continue;
    const kind: DiscountLine["kind"] = a.code ? "code" : "automatic";
    const label = (a.code ? a.code.toUpperCase() : a.title) || "Rabatt";
    const key = `${kind}:${label}`;
    const prev = map.get(key);
    map.set(key, { kind, label, amount: Math.round(((prev?.amount ?? 0) + amount) * 100) / 100 });
  }
  return [...map.values()].sort((a, b) => (a.kind === b.kind ? 0 : a.kind === "automatic" ? -1 : 1));
}

type RawCostLine = { node?: { merchandise?: { id?: string }; cost?: { totalAmount?: { amount?: string } } } };
/**
 * Warenwert ohne Prio-Versand aus Shopifys Antwort.
 * Semantik: line.cost.totalAmount enthält nur Positions-Rabatte (z. B. automatische Set-Rabatte);
 * Bestellrabatte (z. B. DROP20) stehen nur in cart.discountAllocations und sind in cart.cost.totalAmount
 * enthalten. Shopify verteilt Bestellrabatte anteilig auf die Positionen; deshalb wird der Prio-Anteil
 * am Gesamtbetrag als Prio-Zeilenkosten × (Gesamtbetrag / Summe aller Zeilenkosten) rekonstruiert.
 */
export function merchandiseValueExcluding(
  cart: { cost?: { totalAmount?: { amount?: string } }; lines?: { edges?: RawCostLine[] } } | null | undefined,
  excludedVariantId: string | undefined
): number | null {
  const total = parseFloat(cart?.cost?.totalAmount?.amount ?? "");
  const edges = cart?.lines?.edges;
  if (!Number.isFinite(total) || !edges) return null;
  let sum = 0; let excluded = 0;
  for (const e of edges) {
    const amount = parseFloat(e.node?.cost?.totalAmount?.amount ?? "");
    if (!Number.isFinite(amount)) return null;
    sum += amount;
    if (excludedVariantId && e.node?.merchandise?.id === excludedVariantId) excluded += amount;
  }
  if (excluded === 0) return Math.round(total * 100) / 100;
  if (sum <= 0) return null;
  return Math.round(Math.max(0, total - excluded * (total / sum)) * 100) / 100;
}

export async function createShopifyCheckout(
  lines: CheckoutLine[],
  discountCodes?: string[]
): Promise<ShopifyCheckout | null> {
  const input: Record<string, unknown> = {
    lines: lines.map((l) => ({ quantity: l.quantity, merchandiseId: l.variantId, ...(l.attributes ? { attributes: l.attributes } : {}) })),
  };
  if (discountCodes && discountCodes.length > 0) {
    input.discountCodes = discountCodes;
  }

  // Persist Collabs attribution on the cart so it reaches the Shopify order.
  const dtId = getDtId();
  const creator = getCreator();
  const attributes: Array<{ key: string; value: string }> = [...heroOrderAttributes(), ...campaignOrderAttributes()];
  if (dtId) attributes.push({ key: "dt_id", value: dtId });
  if (creator) attributes.push({ key: "creator", value: creator });
  if (attributes.length > 0) input.attributes = attributes;

  const data = await storefrontApiRequest(CART_CREATE_MUTATION, { input });
  const userErrors = data?.data?.cartCreate?.userErrors ?? [];
  if (userErrors.length > 0) {
    console.error('Shopify cartCreate errors:', userErrors);
    return null;
  }
  const cart = data?.data?.cartCreate?.cart;
  const checkoutUrl: string | undefined = cart?.checkoutUrl;
  const cartId: string | undefined = cart?.id;
  if (!checkoutUrl || !cartId) return null;

  // Shopify's subtotalAmount is BEFORE discount codes. totalAmount reflects
  // the Storefront cart total after discount codes, before shipping selection.
  const subtotalRaw = cart?.cost?.totalAmount?.amount;
  const discountedSubtotal =
    typeof subtotalRaw === "string" && !Number.isNaN(parseFloat(subtotalRaw))
      ? parseFloat(subtotalRaw)
      : null;
  const codes: Array<{ code: string; applicable: boolean }> = cart?.discountCodes ?? [];
  const discountApplicable = codes.length === 0 ? true : codes.every((c) => c.applicable);

  // Shopify lässt nicht lieferbare Mengen teils stillschweigend weg – das nie akzeptieren.
  const requested = lines.reduce((sum, l) => sum + l.quantity, 0);
  const quantityMismatch = typeof cart?.totalQuantity === "number" && cart.totalQuantity !== requested;
  const merchandiseValue = merchandiseValueExcluding(cart, VARIANT_GID_BY_ID["prio-versand"]);
  return { url: decorateCheckoutUrl(checkoutUrl), cartId, discountedSubtotal, discountApplicable, discounts: parseDiscountAllocations(cart), quantityMismatch, merchandiseValue };
}

/**
 * The checkout URL is ALWAYS the untouched `cart.checkoutUrl` returned by
 * Shopify – host and path are never rebuilt or string-replaced. We only append
 * the tracking query params Shopify itself expects on a custom storefront
 * (`channel` and the Collabs `dt_id`).
 */
export function decorateCheckoutUrl(checkoutUrl: string): string {
  try {
    const url = new URL(checkoutUrl);
    url.searchParams.set('channel', 'online_store');
    const dtId = getDtId();
    if (dtId && !url.searchParams.has('dt_id')) url.searchParams.set('dt_id', dtId);
    return url.toString();
  } catch {
    return checkoutUrl;
  }
}

const CART_DISCOUNT_CODES_UPDATE_MUTATION = `
  mutation cartDiscountCodesUpdate($cartId: ID!, $discountCodes: [String!]) {
    cartDiscountCodesUpdate(cartId: $cartId, discountCodes: $discountCodes) {
      cart {
        id
        checkoutUrl
        cost { totalAmount { amount currencyCode } }
        discountCodes { code applicable }
      }
      userErrors { field message }
    }
  }
`;

/** Applies a discount code to an EXISTING Shopify cart. */
export async function applyDiscountCodeToCart(
  cartId: string,
  discountCodes: string[]
): Promise<ShopifyCheckout | null> {
  const data = await storefrontApiRequest(CART_DISCOUNT_CODES_UPDATE_MUTATION, {
    cartId,
    discountCodes,
  });
  const userErrors = data?.data?.cartDiscountCodesUpdate?.userErrors ?? [];
  if (userErrors.length > 0) {
    console.error('Shopify cartDiscountCodesUpdate errors:', userErrors);
    return null;
  }
  const cart = data?.data?.cartDiscountCodesUpdate?.cart;
  if (!cart?.checkoutUrl || !cart?.id) return null;

  const amountRaw = cart?.cost?.totalAmount?.amount;
  const discountedSubtotal =
    typeof amountRaw === "string" && !Number.isNaN(parseFloat(amountRaw))
      ? parseFloat(amountRaw)
      : null;
  const codes: Array<{ code: string; applicable: boolean }> = cart?.discountCodes ?? [];
  const discountApplicable = codes.length === 0 ? true : codes.every((c) => c.applicable);

  return {
    url: decorateCheckoutUrl(cart.checkoutUrl),
    cartId: cart.id,
    discountedSubtotal,
    discountApplicable,
    discounts: [],
  };
}

const URL_REDIRECTS_QUERY = `
  query UrlRedirects($first: Int!, $query: String) {
    urlRedirects(first: $first, query: $query) {
      edges { node { id path target } }
    }
  }
`;

/**
 * Resolves a Shopify "URL Redirect" (Online Store > Navigation > URL Redirects).
 * Used for personalised Collabs links like /creatorname.
 */
export async function resolveShopifyRedirect(path: string): Promise<string | null> {
  try {
    const data = await storefrontApiRequest(URL_REDIRECTS_QUERY, {
      first: 10,
      query: `path:${path}`,
    });
    const edges: Array<{ node: { path: string; target: string } }> =
      data?.data?.urlRedirects?.edges ?? [];
    const normalized = path.replace(/\/+$/, "").toLowerCase() || "/";
    const match =
      edges.find((e) => (e.node.path ?? "").replace(/\/+$/, "").toLowerCase() === normalized) ??
      edges[0];
    return match?.node?.target ?? null;
  } catch (e) {
    console.error('Failed to resolve Shopify URL redirect:', e);
    return null;
  }
}


/**
 * Returns true when the Shopify cart no longer exists or has 0 items,
 * which indicates the checkout was completed (or expired).
 */
export async function isShopifyCartCompleted(cartId: string): Promise<boolean> {
  try {
    const data = await storefrontApiRequest(CART_QUERY, { id: cartId });
    const cart = data?.data?.cart;
    // A missing cart can also be expired or inaccessible, not a paid order.
    // Only an explicit emptied checkout cart may clear the local snapshot.
    if (!cart) return false;
    return cart.totalQuantity === 0;
  } catch (e) {
    console.error('Failed to check Shopify cart status:', e);
    return false;
  }
}

// Validates a discount code against Shopify by creating a throwaway cart with
// the code applied and checking the `applicable` flag on the returned cart.
// Returns true only for codes that actually exist and can be used.
const CART_VALIDATE_DISCOUNT_MUTATION = `
  mutation cartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart {
        id
        discountCodes { code applicable }
      }
      userErrors { field message code }
    }
  }
`;

export async function validateDiscountCode(code: string): Promise<boolean> {
  const normalized = code.trim();
  if (!normalized) return false;
  // Known minimum-spend campaign: a single 7.49 EUR probe cannot validate it.
  // Eligibility is evaluated against the actual cart in CartContext/Shopify.
  if (fixedDiscountRule(normalized)) return true;

  // Use any known variant as a stub line so Shopify actually evaluates the code.
  const stubVariantId =
    VARIANT_GID_BY_ID["PEACH PARTY"] ||
    Object.values(VARIANT_GID_BY_ID)[0];
  if (!stubVariantId) return false;

  try {
    const data = await storefrontApiRequest(CART_VALIDATE_DISCOUNT_MUTATION, {
      input: {
        lines: [{ quantity: 1, merchandiseId: stubVariantId }],
        discountCodes: [normalized],
      },
    });
    const userErrors = data?.data?.cartCreate?.userErrors ?? [];
    if (userErrors.length > 0) return false;
    const codes = data?.data?.cartCreate?.cart?.discountCodes ?? [];
    const match = codes.find(
      (c: { code: string; applicable: boolean }) =>
        c.code?.toUpperCase() === normalized.toUpperCase()
    );
    return !!match?.applicable;
  } catch (e) {
    console.error("Failed to validate discount code:", e);
    return false;
  }
}

const PRODUCT_IMAGES_QUERY = `
  query ProductImages($handle: String!) {
    product(handle: $handle) {
      images(first: 12) {
        edges { node { url altText } }
      }
    }
  }
`;

export interface ShopifyImage {
  url: string;
  altText: string | null;
}

/**
 * Skaliert Shopify-CDN-Bilder serverseitig herunter (WebP), damit statt
 * mehrerer MB nur wenige hundert KB geladen werden.
 */
export function shopifyImageUrl(url: string, width: number): string {
  try {
    const u = new URL(url);
    if (!u.hostname.includes("shopify")) return url;
    u.searchParams.set("width", String(Math.round(width)));
    u.searchParams.set("format", "webp");
    return u.toString();
  } catch {
    return url;
  }
}

/** srcSet für responsive Auslieferung. */
export function shopifyImageSrcSet(url: string, widths: number[]): string {
  return widths.map((w) => `${shopifyImageUrl(url, w)} ${w}w`).join(", ");
}


// Galerie der neuen Sorten (gleiche Reihenfolge wie bei den bestehenden:
// Vorteile/Sortiment, Anwendung, Inhaltsstoffe)
const THAI_ANWENDUNG = "https://cdn.shopify.com/s/files/1/1012/7609/0710/files/foquz_product_image_thai_anwendung.jpg?v=1788078644";
const LOCAL_GALLERY_BY_HANDLE: Record<string, ShopifyImage[]> = {
  "watermelon-flex": [
    { url: watermelonVorteile.url, altText: "Watermelon Flex – Das ist FOQUZ" },
    { url: THAI_ANWENDUNG, altText: "FOQUZ Anwendung" },
    { url: watermelonInhaltsstoffe.url, altText: "Watermelon Flex – Inhaltsstoffe" },
  ],
  "blueberry-flow": [
    { url: blueberryVorteile.url, altText: "Blueberry Flow – Das ist FOQUZ" },
    { url: THAI_ANWENDUNG, altText: "FOQUZ Anwendung" },
    { url: blueberryInhaltsstoffe.url, altText: "Blueberry Flow – Inhaltsstoffe" },
  ],
};

const SQUAD_BUNDLE_EXTRA_IMAGES: ShopifyImage[] = [
  { url: watermelonInhaltsstoffe.url, altText: "Watermelon Flex – Packungsinhalt" },
  { url: blueberryInhaltsstoffe.url, altText: "Blueberry Flow – Packungsinhalt" },
];

const imageKey = (image: ShopifyImage) => {
  const source = `${image.url} ${image.altText ?? ""}`.toLowerCase();
  if (source.includes("watermelon") && (source.includes("inhalt") || source.includes("packung"))) return "watermelon-packungsinhalt";
  if (source.includes("blueberry") && (source.includes("inhalt") || source.includes("packung"))) return "blueberry-packungsinhalt";
  return image.url.split("?")[0];
};

const uniqueImages = (images: ShopifyImage[]) => {
  const seen = new Set<string>();
  return images.filter((image) => {
    const key = imageKey(image);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const galleryCache = new Map<string, Promise<ShopifyImage[]>>();

/** Extra gallery images uploaded in Shopify (primary image excluded). Ergebnis wird gecacht. */
export function fetchProductGalleryImages(handle: string): Promise<ShopifyImage[]> {
  // Das 10er nutzt dieselben Galeriebilder wie das 5er (eigene Box-Fotos bleiben vorn).
  if (handle === "vorrats-bundle" || handle === "squad-bundle") handle = "5er-squad-bundle";
  const local = LOCAL_GALLERY_BY_HANDLE[handle];
  if (local) return Promise.resolve(local);
  const cached = galleryCache.get(handle);
  if (cached) return cached;

  const promise = (async () => {
    try {
      const data = await storefrontApiRequest(PRODUCT_IMAGES_QUERY, { handle });
      const edges: Array<{ node: ShopifyImage }> = data?.data?.product?.images?.edges ?? [];
      // Feste Reihenfolge nach dem Video/Hauptbild:
      // 1. Sortiment, 2. Anwendung, 3. Inhaltsstoffe, danach der Rest.
      const order = ["sortiment", "anwendung", "inhaltsstoffe"];
      const rank = (url: string) => {
        const name = url.toLowerCase();
        const i = order.findIndex((k) => name.includes(k));
        return i === -1 ? order.length : i;
      };
      const images = edges
        .slice(1)
        .map((e) => e.node)
        .sort((a, b) => rank(a.url) - rank(b.url));
      return handle === "5er-squad-bundle" ? uniqueImages([...images, ...SQUAD_BUNDLE_EXTRA_IMAGES]) : images;
    } catch (e) {
      console.error("Failed to fetch product images:", e);
      galleryCache.delete(handle);
      return [];
    }
  })();

  galleryCache.set(handle, promise);
  return promise;
}

/** Lädt Galerie-Daten + Bilddateien im Hintergrund vor, damit die Produktseite instant wirkt. */
export function prefetchProductGallery(handle: string, widths: number[] = [200, 800]) {
  fetchProductGalleryImages(handle).then((imgs) => {
    if (typeof window === "undefined") return;
    imgs.forEach((img) => {
      widths.forEach((w) => {
        const preload = new Image();
        preload.decoding = "async";
        preload.src = shopifyImageUrl(img.url, w);
      });
    });
  });
}


/**
 * Die Bundles der Shopify-Bundles-App lassen sich nicht im Lovable-Kanal freigeben.
 * Verfügbarkeit kommt daher aus dem öffentlichen Produkt-JSON des Onlineshops,
 * Warenkörbe mit Bundles gehen per Cart-Permalink über den Onlineshop in den Checkout.
 */
export { ONLINE_STORE_ORIGIN };

export const BUNDLE_VARIANT_BY_NAME: Record<string, string> = Object.fromEntries(
  ONLINE_BUNDLES.map((b) => [b.title, `gid://shopify/ProductVariant/${b.variantId}`]),
);

export const ONLINE_STORE_BUNDLE_VARIANTS = new Set([...Object.values(BUNDLE_VARIANT_BY_NAME), ...CAMPAIGN_ONLINE_STORE_GIDS]);

const numericId = (gid: string) => gid.split("/").pop() ?? gid;

/** Liefert je Bundle-Name true/false (nur verifizierte, lieferbare Bundles sind true). */
export async function fetchBundleAvailability(): Promise<Record<string, boolean>> {
  const s = await refreshOnlineBundles();
  return Object.fromEntries(ONLINE_BUNDLES.map((b) => [b.title, s?.[b.cartId] === "ready"]));
}

/**
 * Cart-Permalink über den Onlineshop: bildet immer den kompletten aktuellen Warenkorb ab
 * (wird bei jeder Änderung neu erzeugt). Rabattcode und Attribution gehen mit.
 * https://shopify.dev/docs/apps/build/checkout/create-cart-permalinks
 */
export function buildOnlineStoreCartPermalink(lines: CheckoutLine[], discountCode?: string | null): string {
  // Prio-Versand ist im Onlineshop bewusst nicht freigegeben → nie in den Permalink.
  const prioGid = VARIANT_GID_BY_ID["prio-versand"];
  const merged = new Map<string, number>();
  for (const l of lines) {
    if (l.variantId === prioGid) continue;
    merged.set(numericId(l.variantId), (merged.get(numericId(l.variantId)) ?? 0) + l.quantity);
  }
  const path = [...merged].map(([id, qty]) => `${id}:${qty}`).join(",");
  const url = new URL(`${ONLINE_STORE_ORIGIN}/cart/${path}`);
  if (discountCode) url.searchParams.set("discount", discountCode);
  const dtId = getDtId();
  const creator = getCreator();
  if (dtId) { url.searchParams.set("attributes[dt_id]", dtId); url.searchParams.set("dt_id", dtId); }
  if (creator) url.searchParams.set("attributes[creator]", creator);
  for (const { key, value } of heroOrderAttributes()) url.searchParams.set(`attributes[${key}]`, value);
  for (const { key, value } of campaignOrderAttributes()) url.searchParams.set(`attributes[${key}]`, value);
  for (const [key, value] of campaignUtmParams()) url.searchParams.set(key, value);
  return url.toString();
}
