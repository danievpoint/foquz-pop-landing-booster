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
