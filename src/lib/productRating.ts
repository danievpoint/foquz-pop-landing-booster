import { ALL_FIXED_BUNDLES, products, newFlavorProducts } from "@/data/products";
import { SHOPIFY_PRODUCT_ID_BY_HANDLE } from "./shopify";
import { storefrontApiRequest } from "./shopify";

export interface ProductRating { rating: number; count: number }
const cache = new Map<string, { at: number; value: ProductRating | null }>();
const pending = new Map<string, Promise<ProductRating | null>>();

export function parseProductRating(product: { rating?: { value: string } | null; count?: { value: string } | null } | null): ProductRating | null {
  if (!product?.rating || !product.count) return null;
  try {
    const raw = JSON.parse(product.rating.value);
    const rating = Number(raw.value), count = Number(product.count.value);
    if (Number(raw.scale_max) !== 5 || !Number.isFinite(rating) || rating < 1 || rating > 5 || !Number.isSafeInteger(count) || count < 1) return null;
    return { rating, count };
  } catch { return null; }
}

/** Public product metadata, no Loox script, cookies, visitor IDs or review text. */
export async function fetchProductRating(productId: string): Promise<ProductRating | null> {
  if (!/^\d+$/.test(productId)) return null;
  const saved = cache.get(productId);
  if (saved && Date.now() - saved.at < 5 * 60_000) return saved.value;
  const inflight = pending.get(productId);
  if (inflight) return inflight;
  const request = (async () => {
    try {
      const result = await storefrontApiRequest(`query ProductRating($id: ID!) {
        product(id: $id) {
          rating: metafield(namespace: "reviews", key: "rating") { value }
          count: metafield(namespace: "reviews", key: "rating_count") { value }
        }
      }`, { id: `gid://shopify/Product/${productId}` });
      if (result?.errors || !result?.data) return null;
      const value = parseProductRating(result.data.product);
      cache.set(productId, { at: Date.now(), value });
      return value;
    } catch { return null; }
    finally { pending.delete(productId); }
  })();
  pending.set(productId, request);
  return request;
}

/** Each distinct flavour counts once, even in a box with two cans per flavour. */
export function combineRatings(ratings: Array<ProductRating | null>): ProductRating | null {
  if (!ratings.length || ratings.some(r => !r)) return null;
  const values = ratings as ProductRating[];
  const count = values.reduce((sum, r) => sum + r.count, 0);
  return { rating: Math.round(values.reduce((sum, r) => sum + r.rating * r.count, 0) / count * 10) / 10, count };
}
export async function fetchBundleRating(handle: string): Promise<ProductRating | null> {
  const bundle = ALL_FIXED_BUNDLES.find(b => b.handle === handle);
  if (!bundle) return null;
  const ids = Object.keys(bundle.mix).map(flavour => {
    const product = [...products, ...newFlavorProducts].find(p => p.name === flavour);
    return product ? SHOPIFY_PRODUCT_ID_BY_HANDLE[product.handle] : undefined;
  });
  if (ids.some(id => !id)) return null;
  return combineRatings(await Promise.all([...new Set(ids)].map(id => fetchProductRating(id!))));
}

/**
 * Shopweite Loox-Zahlen (alle Bewertungen), serverseitig über die Funktion loox-stats geholt.
 * Der Besucher spricht dabei nur mit unserer Funktion, nicht mit Loox.
 */
let shopCache: { at: number; value: ProductRating | null } | null = null;
let shopPending: Promise<ProductRating | null> | null = null;
export async function fetchShopRating(): Promise<ProductRating | null> {
  if (shopCache && Date.now() - shopCache.at < 5 * 60_000) return shopCache.value;
  if (shopPending) return shopPending;
  const base = import.meta.env.VITE_SUPABASE_URL;
  if (!base || typeof fetch !== "function") return null;
  shopPending = (async () => {
    try {
      const res = await fetch(`${base}/functions/v1/loox-stats`);
      if (!res.ok) return null;
      const raw = await res.json();
      const rating = Number(raw?.rating), count = Number(raw?.count);
      const value = Number.isFinite(rating) && rating >= 1 && rating <= 5 && Number.isSafeInteger(count) && count > 0 ? { rating, count } : null;
      shopCache = { at: Date.now(), value };
      return value;
    } catch { return null; }
    finally { shopPending = null; }
  })();
  return shopPending;
}
