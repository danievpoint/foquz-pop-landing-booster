import { forwardRef } from "react";
import { Link } from "react-router-dom";
import { CalendarClock, Check, Gift, PackageCheck, ShieldCheck, Wallet } from "lucide-react";
import { CAMPAIGN, VISIBLE_CAMPAIGN_TIERS, euro, tierCans, tierIsOrderable, tierOfferSubline } from "../config";
import { useOffer } from "../offer";

const WATERMELON_IMG = "/images/product-pages/product-new-watermelon.webp";
const BLUEBERRY_IMG = "/images/product-pages/product-new-blueberry.webp";

interface Props {
  /** Überschrift der Box, z. B. „Leser-Angebot“. */
  eyebrow?: string;
  id?: string;
}

/**
 * Offer-Box mit den drei Stufen. Alle Preise, Namen und Zeilen kommen aus src/campaign/config.ts.
 */
const OfferBox = forwardRef<HTMLDivElement, Props>(({ eyebrow, id }, ref) => {
  const { phase, selected, setSelected, tierName, buy } = useOffer();
  const current = CAMPAIGN.tiers.find((t) => t.key === selected)!;
  const orderable = tierIsOrderable(current);
  const title = phase.phase === "xmas" ? "Xmas-Special" : "Lagerräumung";

  return (
    <div ref={ref} id={id} className="comic-card mx-auto w-full max-w-xl scroll-mt-28 overflow-hidden bg-white">
      <div className="bg-secondary px-4 py-3 text-center border-b-2 border-black">
        {eyebrow && <p className="text-xs font-black uppercase tracking-widest">{eyebrow}</p>}
        <p className="text-xl font-black uppercase leading-tight">{title}: Blueberry Flow + Watermelon Flex</p>
      </div>

      <div className="space-y-4 p-4">
        <div className="flex items-end justify-center gap-3" aria-hidden="true">
          <img src={BLUEBERRY_IMG} alt="" width={90} height={121} loading="lazy" decoding="async" className="h-28 w-auto -rotate-6" />
          <img src={WATERMELON_IMG} alt="" width={90} height={121} loading="lazy" decoding="async" className="h-28 w-auto rotate-6" />
        </div>
        <p className="text-center text-sm font-bold">Jede Box: beide Sorten je zur Hälfte. Ohne Nikotin. Ohne Koffein.</p>

        <div className="flex items-start gap-2 rounded-lg border-2 border-black bg-[hsl(var(--foquz-lightblue))] px-3 py-2 text-sm font-bold">
          <CalendarClock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p>{phase.deliveryNote}</p>
            {phase.stock && (
              <p className="mt-1 font-semibold">
                Noch auf Lager: Blueberry Flow {phase.stock.blueberry} Dosen · Watermelon Flex {phase.stock.watermelon} Dosen
              </p>
            )}
          </div>
        </div>
        {phase.xmasExtra && (
          <p className="flex items-center gap-2 text-sm font-bold">
            <Gift className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" /> {phase.xmasExtra}
          </p>
        )}

        <fieldset className="space-y-3">
          <legend className="sr-only">Angebot wählen</legend>
          {VISIBLE_CAMPAIGN_TIERS.map((t) => {
            const active = t.key === selected;
            const tip = t.key === CAMPAIGN.defaultTier;
            return (
              <label
                key={t.key}
                className={`relative flex cursor-pointer items-center gap-3 rounded-xl border-2 border-black p-3 transition-colors ${
                  tip ? "bg-violet-600 text-white" : active ? "bg-secondary/25" : "bg-white"
                } ${active ? "shadow-[3px_3px_0_0_#000]" : ""
                }`}
              >
                <input
                  type="radio"
                  name={`tier-${id ?? "offer"}`}
                  value={t.key}
                  checked={active}
                  onChange={() => setSelected(t.key)}
                  className={`h-5 w-5 shrink-0 ${tip ? "accent-[#FFD11A]" : "accent-black"}`}
                />
                {tip && (
                  <span className="absolute -top-2.5 right-3 rounded-full border-2 border-black bg-[#FFD11A] px-2 py-0.5 text-[10px] font-black uppercase text-black">
                    Beliebteste Wahl
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block font-black uppercase leading-tight">{tierName(t)}{t.key === "four" ? ` · ${tierCans(t)} Dosen` : ""}</span>
                  <span className={`block text-xs font-semibold ${tip ? "text-white/85" : "text-foreground/75"}`}>
                    {t.blueberry}× Blueberry + {t.watermelon}× Watermelon{t.key !== "four" ? ` · ${tierCans(t)} Dosen` : ""}
                  </span>
                  <span className="block text-xs font-bold">
                    {tierOfferSubline(t)}
                  </span>
                </span>
                <span className="text-right">
                  <span className="block text-lg font-black leading-none">{euro(t.price)}</span>
                  <span className={`block text-[11px] font-semibold ${tip ? "text-white/75" : "text-foreground/60"}`}>
                    einzeln <s>{euro(t.compareAt)}</s>
                  </span>
                </span>
              </label>
            );
          })}
        </fieldset>

        <div className="flex items-center gap-3">
          <div className="shrink-0">
            <p className="text-2xl font-black leading-none">{euro(current.price)}</p>
            <p className="text-[11px] font-semibold text-foreground/70">inkl. MwSt.</p>
          </div>
          <button
            type="button"
            onClick={() => buy()}
            disabled={!orderable}
            className="comic-btn flex-1 bg-black px-4 py-3 text-base text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {orderable ? `In den Warenkorb – ${euro(current.price)}` : "Bald bestellbar"}
          </button>
        </div>
        {!orderable && (
          <p className="rounded-md bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-900">
            Vorschau: Das Bundle-Produkt „{tierName(current)}“ ist im Shop noch nicht angelegt.
          </p>
        )}

        <ul className="space-y-1.5 text-sm">
          <li className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
            <span>
              {CAMPAIGN.showExtendedGuarantee ? CAMPAIGN.extendedGuaranteeText : CAMPAIGN.guaranteeText}.{" "}
              <Link to={CAMPAIGN.guaranteeUrl} className="font-semibold underline">Bedingungen</Link>
            </span>
          </li>
          {CAMPAIGN.showPayLater && (
            <li className="flex items-start gap-2">
              <Wallet className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
              <span>{CAMPAIGN.payLaterText}</span>
            </li>
          )}
          <li className="flex items-start gap-2">
            <PackageCheck className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
            <span>
              Versand mit DHL in 2 bis 5 Werktagen. Ab 29 € versandkostenfrei, sonst{" "}
              <Link to="/versandbedingungen" className="font-semibold underline">Versandkosten</Link>.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
            <span>14 Tage Widerrufsrecht · PayPal, Klarna, Kreditkarte</span>
          </li>
        </ul>
      </div>
    </div>
  );
});
OfferBox.displayName = "OfferBox";

export default OfferBox;
