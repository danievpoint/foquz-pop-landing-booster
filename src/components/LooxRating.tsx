import { useEffect, useState } from "react";
import { fetchProductRating, type ProductRating } from "@/lib/productRating";

/** Product-specific published Loox totals, supplied as native Shopify metadata. */
const LooxRating = ({ productId, className = "" }: { productId: string; className?: string }) => {
  const [result, setResult] = useState<{ id: string; value: ProductRating } | null>(null);
  useEffect(() => {
    let cancelled = false;
    void fetchProductRating(productId).then(value => {
      if (!cancelled) setResult(value ? { id: productId, value } : null);
    });
    return () => { cancelled = true; };
  }, [productId]);
  const value = result?.id === productId ? result.value : null;
  // Missing data must never turn into invented stars or another product's score.
  if (!value) return null;
  const label = `${value.rating.toLocaleString("de-DE", { maximumFractionDigits: 2 })} / 5 · ${value.count} ${value.count === 1 ? "Bewertung" : "Bewertungen"}`;
  return <div className={`flex flex-wrap items-center gap-2 text-sm font-bold mb-3 ${className}`} aria-label={label}>
    <span className="relative inline-block text-xl tracking-wider leading-none text-black/25" aria-hidden="true">
      ★★★★★<span className="absolute inset-y-0 left-0 overflow-hidden whitespace-nowrap text-amber-500" style={{ width: `${value.rating / 5 * 100}%` }}>★★★★★</span>
    </span>
    <span>{label}</span>
  </div>;
};
export default LooxRating;
