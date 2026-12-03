import { Link } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import foquzLogo from "@/assets/foquz-logo-full.svg";
import { useCart } from "@/contexts/CartContext";
import CartDrawer from "@/components/CartDrawer";

/**
 * Reduziertes Menü für die Kampagnenseiten: nur Logo und Warenkorb.
 * Sitzt wie die Shop-Navbar direkt unter dem globalen Laufband.
 */
const CampaignHeader = () => {
  const { count, openCart } = useCart();
  return (
    <>
      <header
        data-chrome
        className="fixed left-0 right-0 z-[9999] border-b-[3px] border-foreground bg-[hsl(var(--foquz-lightblue))]"
        style={{
          top: "calc(var(--safe-area-top) + var(--marquee-full))",
          transform: "translate3d(0, calc(var(--marquee-height) - var(--marquee-full)), 0)",
          willChange: "transform",
        }}
      >
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <span className="w-10" aria-hidden="true" />
          <Link to="/" aria-label="FOQUZ Startseite">
            <img src={foquzLogo} alt="FOQUZ" width={120} height={40} className="h-9 w-auto" />
          </Link>
          <button
            type="button"
            onClick={openCart}
            aria-label="Warenkorb öffnen"
            className="relative rounded-full border-2 border-foreground bg-card p-2 shadow-lg"
          >
            <ShoppingCart size={20} className="text-foreground" />
            {count > 0 && (
              <span className="comic-outline absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-secondary text-[10px] font-black text-secondary-foreground">
                {count}
              </span>
            )}
          </button>
        </div>
      </header>
      {/* Platz für den fixierten Header */}
      <div aria-hidden="true" className="h-14" />
      <CartDrawer />
    </>
  );
};

export default CampaignHeader;
