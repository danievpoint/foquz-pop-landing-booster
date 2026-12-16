import { useEffect, useState, type RefObject } from "react";
import { CAMPAIGN, euro, tierIsOrderable } from "../config";
import { useOffer } from "../offer";

/**
 * Fester Kaufbalken am unteren Bildschirmrand. Erscheint, sobald keine Offer-Box mehr
 * im Bild ist, und verschwindet, solange eine Offer-Box sichtbar ist.
 */
const StickyBuyBar = ({ watch, label }: { watch: RefObject<HTMLElement>[]; label?: string }) => {
  const { selected, tierName, buy } = useOffer();
  const tier = CAMPAIGN.tiers.find((t) => t.key === selected)!;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const seen = new Map<Element, boolean>();
    const update = () => {
      const anyOfferVisible = [...seen.values()].some(Boolean);
      setVisible(window.scrollY > 400 && !anyOfferVisible);
    };
    // Kopfzeile oben und Kaufbalken unten zählen nicht als „sichtbar“.
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => seen.set(e.target, e.isIntersecting));
        update();
      },
      { rootMargin: "-120px 0px -120px 0px" },
    );
    watch.forEach((r) => r.current && io.observe(r.current));
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, [watch]);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-[9990] border-t-2 border-black bg-white px-4 pt-2 transition-transform duration-200 ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
      style={{ paddingBottom: "calc(0.5rem + env(safe-area-inset-bottom))" }}
      aria-hidden={!visible}
    >
      <div className="mx-auto flex max-w-xl items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-black uppercase leading-tight">{label ?? tierName(tier)}</p>
          <p className="text-xs font-semibold text-foreground/70">
            {euro(tier.price)} inkl. MwSt. · {tier.freeShipping ? "gratis Versand" : "zzgl. Versand"}
          </p>
        </div>
        <button
          type="button"
          tabIndex={visible ? 0 : -1}
          onClick={() => buy()}
          disabled={!tierIsOrderable(tier)}
          className="comic-btn shrink-0 bg-black px-5 py-2.5 text-sm text-white disabled:opacity-60"
        >
          {tierIsOrderable(tier) ? `In den Warenkorb – ${euro(tier.price)}` : "Bald bestellbar"}
        </button>
      </div>
    </div>
  );
};

export default StickyBuyBar;
