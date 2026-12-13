import { ALL_FIXED_BUNDLES, bundlePrice } from "@/data/products";
import { useBundleStatus } from "@/lib/setMix";
import { useCart } from "@/contexts/CartContext";

/** Same native-bundle cart path and fresh stock validation as the product page. */
export default function BundleAddButton({ handle, className = "" }: { handle: string; className?: string }) {
  const bundle = ALL_FIXED_BUNDLES.find(b => b.handle === handle);
  const status = useBundleStatus(handle);
  const { addToCart } = useCart();
  if (!bundle) return null;
  return <button type="button" disabled={status !== "available"}
    onClick={() => addToCart(1, { id: bundle.handle, name: bundle.name, price: bundlePrice(bundle), image: bundle.image })}
    className={`comic-btn font-black text-center disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    style={{ backgroundColor: "#ffd618", color: "#000" }}>
    {status === "available" ? "IN DEN WARENKORB" : status === "unavailable" ? "AKTUELL AUSVERKAUFT" : status === "unverified" ? "BALD BESTELLBAR" : "BESTAND WIRD GEPRÜFT …"}
  </button>;
}
