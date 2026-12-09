import { useEffect, useState, useId } from "react";
import { fetchProductRating, fetchBundleRating, fetchShopRating, type ProductRating } from "@/lib/productRating";

/** Shopweite Loox-Zahlen (alle Bewertungen); fällt auf die Werte des Produkts bzw. Sets zurück, wenn die nicht abrufbar sind. */
const LooxRating = ({ productId, bundleHandle, className = "" }: { productId?: string; bundleHandle?: string; className?: string }) => {
  const clipId = useId().replace(/:/g, "");
  const identity = bundleHandle ? `bundle:${bundleHandle}` : productId;
  const [result, setResult] = useState<{ id: string; value: ProductRating; shop: boolean } | null>(null);
  useEffect(() => {
    let cancelled = false;
    const own = () => bundleHandle ? fetchBundleRating(bundleHandle) : productId ? fetchProductRating(productId) : Promise.resolve(null);
    void fetchShopRating().then(async shopValue => {
      const value = shopValue ?? await own();
      if (!cancelled) setResult(value ? { id: identity!, value, shop: !!shopValue } : null);
    });
    return () => { cancelled = true; };
  }, [productId, bundleHandle, identity]);
  const value = result?.id === identity ? result.value : null;
  const shop = !!result?.shop;
  // Missing data must never turn into invented stars or another product's score.
  if (!value) return null;
  const label = `${value.rating.toLocaleString("de-DE", { maximumFractionDigits: 2 })} / 5 · ${value.count} ${value.count === 1 ? "Bewertung" : "Bewertungen"}${shop ? " (alle Sorten)" : bundleHandle ? " der enthaltenen Sorten" : ""}`;
  return <div className={`flex flex-wrap items-center gap-2 text-sm font-bold mb-3 ${className}`} aria-label={label}>
    <span className="inline-flex shrink-0 items-center gap-0.5" aria-hidden="true">
      {[0, 1, 2, 3, 4].map(i => <svg key={i} width="18" height="18" viewBox="0 0 24 24" className="block shrink-0" focusable="false">
        <defs><clipPath id={`${clipId}-${i}`}><rect x="0" y="0" width={24 * Math.max(0, Math.min(1, value.rating - i))} height="24" /></clipPath></defs>
        <path d="m12 2.5 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9Z" fill="#e2e8f0" stroke="#754500" strokeWidth="1" />
        <path d="m12 2.5 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9Z" fill="#f5b400" stroke="#754500" strokeWidth="1" clipPath={`url(#${clipId}-${i})`} />
      </svg>)}
    </span>
    <span>{label}</span>
  </div>;
};
export default LooxRating;
