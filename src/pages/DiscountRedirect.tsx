import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import {
  captureAttributionFromSearch,
  mergeTrackingParams,
  sanitizeInternalRedirect,
  setPendingDiscountCode,
} from "@/lib/attribution";

/** Discount links prefill the cart field. Applying a discount always needs a customer click. */
const DiscountRedirect = () => {
  const { code } = useParams<{ code: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { openCart } = useCart();
  const handled = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    captureAttributionFromSearch(location.search);

    const normalized = (code ?? "").trim().toUpperCase();
    if (!normalized) {
      setError("Kein Rabattcode angegeben.");
      return;
    }

    // Store a suggestion without changing the applied discount.
    setPendingDiscountCode(normalized);
    openCart(); // Prefill only; the customer must press ANWENDEN.

    const params = new URLSearchParams(location.search);
    const target = sanitizeInternalRedirect(params.get("redirect")) ?? "/";
    navigate(mergeTrackingParams(target, location.search), { replace: true });
  }, [code, location.search, openCart, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 text-center">
      <p className="text-muted-foreground">
        {error ?? "Rabattcode wird zur Eingabe vorbereitet…"}
      </p>
    </div>
  );
};

export default DiscountRedirect;
