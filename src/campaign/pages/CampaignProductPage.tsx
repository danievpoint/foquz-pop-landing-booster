import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Helmet } from "react-helmet-async";
import { CalendarClock, Check, ChevronDown, Gift, Sparkles, X } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PaymentLogos from "@/components/PaymentLogos";
import PurchaseBadges from "@/components/PurchaseBadges";
import LooxRating from "@/components/LooxRating";
import LooxReviews from "@/components/LooxReviews";
import { FreeShippingStatus, ProductPromise } from "@/components/product-pages/ShopIntegration";
import { useProductPage } from "@/hooks/useProductPage";
import { CAMPAIGN, VISIBLE_CAMPAIGN_TIERS, euro, tierCans, tierIsOrderable, tierOfferSubline, tierPerCan, type CampaignPhase, type CampaignTier, type TierKey } from "../config";
import { OfferProvider, useOffer } from "../offer";
import { LegalStrip, useCampaignFaqs } from "../components/Sections";
import StickyBuyBar from "../components/StickyBuyBar";
import type { CampaignPage } from "../attribution";

/**
 * Kampagnenseite im Aufbau der Produktseiten (Vorlage: /produkt/watermelon-flex),
 * aber mit den drei Kampagnenstufen im Kaufbereich. Die Produktseiten selbst bleiben unverändert;
 * die Abschnitte sind hier bewusst kopiert und auf das Duo Blueberry Flow + Watermelon Flex angepasst.
 */

const IMG = "/images/product-pages";
const LIGHTBLUE = "#c5e6f2";

const GALLERY = [
  { url: `${IMG}/watermelon-lifestyle.webp`, alt: "Mann mit FOQUZ-Brille riecht an der Dose Watermelon Flex" },
  { url: `${IMG}/blueberry-lifestyle.webp`, alt: "Mann hält die geöffnete Dose Blueberry Flow unter die Nase" },
  { url: `${IMG}/product-new-watermelon.webp`, alt: "FOQUZ Riechdose Watermelon Flex" },
  { url: `${IMG}/product-new-blueberry.webp`, alt: "FOQUZ Riechdose Blueberry Flow" },
];

const BASE_INGREDIENTS = ["Zitronengras", "Gewürznelke", "Weißdorn", "Süßholz", "Knöterichwurzel", "Osmanthusblüte", "Jasminblüte", "Menthol"];
const FLAVORS = [
  {
    name: "WATERMELON FLEX",
    color: "#ff6b9d",
    can: `${IMG}/product-new-watermelon.webp`,
    scent: "Saftige Wassermelone trifft auf Menthol und den FOQUZ Pflanzen- und Aromenmix.",
    ingredients: [...BASE_INGREDIENTS, "Wassermelonenaroma"],
  },
  {
    name: "BLUEBERRY FLOW",
    color: "#7c5cff",
    can: `${IMG}/product-new-blueberry.webp`,
    scent: "Fruchtige Blaubeere trifft auf Menthol und den FOQUZ Pflanzen- und Aromenmix.",
    ingredients: [...BASE_INGREDIENTS, "Blaubeeraroma"],
  },
];

const comparisons = [
  {
    heading: "FOQUZ VS. STANDARD",
    foquzTitle: "FOQUZ",
    compTitle: "STANDARD",
    compImg: `${IMG}/dose-vergleich-incognito.webp`,
    compAlt: "Standard Dose",
    foquz: ["Viele verschiedene Sorten", "Anwendung & Zutaten auf Deutsch", "Deutsche Marke, Versand aus Deutschland", "Deutscher Support"],
    comp: ["Oft nur Menthol & Kampfer", "Oft auf Englisch oder Thailändisch", "Oft Importware oder Versand aus dem Ausland", "Oft kein Support oder Sitz im Ausland"],
  },
  {
    heading: "FOQUZ VS. NASENSPRAY",
    foquzTitle: "FOQUZ*",
    compTitle: "NASENSPRAY",
    compImg: `${IMG}/comparison-nasenspray.webp`,
    compAlt: "Nasenspray",
    foquzFootnote: "*FOQUZ ist nicht zur Behandlung einer verstopften Nase, Erkältung oder Allergie bestimmt.",
    footnote: "**Gilt nur für bestimmte abschwellende Nasensprays. Anwendung nach Packungsbeilage.",
    foquz: ["Kein Sprühstoß, keine Flüssigkeit", "Wiederverschließbar & mobil", "Kein Arzneimittel und kein Medizinprodukt", "Frische-Moment direkt beim Riechen"],
    comp: [
      "Sprühflüssigkeit bzw. Wirkstoff und Anwendung abhängig vom Produkt",
      "Anwendung nach Packungsangabe",
      "Je nach Produkt Arzneimittel oder Medizinprodukt",
      "Möglicher Rebound-Effekt bei zu langer oder zu häufiger Anwendung**",
    ],
  },
  {
    heading: "FOQUZ VS. ENERGY DRINK",
    foquzTitle: "FOQUZ",
    compTitle: "ENERGY DOSE*",
    compImg: `${IMG}/comparison-energydrink.webp`,
    compAlt: "Energy Drink",
    footnote: "*Vergleich mit einem zucker- und koffeinhaltigen Energy Drink in einer 500-ml-Dose mit nicht wiederverschließbarem Aufreißverschluss.",
    foquz: ["Refreshmoment ohne Koffein", "Sofortiger Refresh-Moment", "Riechen ohne Zuckeraufnahme", "Mobil & wiederverschließbar"],
    comp: ["Koffein kann deinen Schlaf beeinträchtigen.", "Koffein kann länger nachwirken, als du möchtest.", "Oft zu viel Zucker", "Nach dem Öffnen nicht wiederverschließbar"],
  },
];

export interface CampaignProductContent {
  page: CampaignPage;
  /** Seitenspezifische Phase, z. B. ganzjährig neutrale Lagerräumung auf /januar. */
  forcedPhase?: CampaignPhase;
  /** Neutrale Abweichungen von den globalen Phasen-Namen, ohne Warenkorb-IDs zu ändern. */
  tierNames?: Partial<Record<TierKey, string>>;
  metaTitle: string;
  metaDescription: string;
  /** Zeile unter dem Titel im Kaufbereich. */
  subline: ReactNode;
  /** Eigene Sektion direkt unter dem Kaufbereich (z. B. Gaming-Bezug). */
  topSection?: ReactNode;
  /** Zusatz-Sektion, nur in Phase 1 (Weihnachten). */
  xmasSection?: ReactNode;
  /** Welches Lifestylefoto zuerst in der Galerie steht. */
  leadFlavor?: "watermelon" | "blueberry";
  /** Eigenes erstes Galeriebild der Seite; `xmasOnly` blendet es nach der Weihnachtsphase aus. */
  heroImage?: { url: string; alt: string; xmasOnly?: boolean };
  /** Eigene Galerie statt der Standardbilder (Lifestyle + Dosen). */
  gallery?: { url: string; alt: string }[];
}

const ComicBox = ({ title, children, className = "" }: { title: ReactNode; children: ReactNode; className?: string }) => (
  <div className={`bg-white rounded-xl border-2 border-black shadow-[6px_6px_0_0_#000] p-5 md:p-6 ${className}`}>
    <h3 className="font-barlow font-extrabold text-xl md:text-2xl mb-4 leading-tight">{title}</h3>
    {children}
  </div>
);

/* ---------------- Galerie ---------------- */

const Gallery = ({ lead = "watermelon", hero, custom }: { lead?: "watermelon" | "blueberry"; hero?: { url: string; alt: string }; custom?: { url: string; alt: string }[] }) => {
  const base = custom ?? (lead === "blueberry" ? [GALLERY[1], GALLERY[0], GALLERY[3], GALLERY[2]] : GALLERY);
  const images = hero ? [hero, ...base] : base;
  const [active, setActive] = useState(0);
  const img = images[active];
  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-hidden rounded-2xl border-2 border-black bg-white shadow-[6px_6px_0_0_#000]">
        <img src={img.url} alt={img.alt} width={1200} height={1200} fetchPriority={active === 0 ? "high" : "auto"} decoding="async" className="aspect-square w-full object-cover" />
      </div>
      <div className={`grid ${images.length > 5 ? "grid-cols-6" : images.length > 4 ? "grid-cols-5" : "grid-cols-4"} gap-2 sm:gap-3`}>
        {images.map((g, i) => (
          <button
            key={g.url}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`Bild ${i + 1}: ${g.alt}`}
            aria-pressed={i === active}
            className={`overflow-hidden rounded-xl border-2 border-black bg-white transition-shadow ${i === active ? "shadow-[3px_3px_0_0_#000] ring-2 ring-yellow-400" : "opacity-80"}`}
          >
            <img src={g.url} alt="" loading="lazy" decoding="async" className="aspect-square w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
};

/* ---------------- Stufenauswahl im Stil der Produktseiten ---------------- */

const TierOption = ({ t, selected, onSelect, name }: { t: CampaignTier; selected: boolean; onSelect: () => void; name: string }) => {
  const highlight = t.key === CAMPAIGN.defaultTier;
  const save = t.compareAt - t.price;
  return (
    <div className="relative">
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className={[
          "relative w-full min-h-[64px] flex items-center gap-2 rounded-2xl text-left transition-all duration-200",
          highlight ? "border-4 border-black bg-violet-600 text-white p-3" : "border-2 border-black bg-white text-black p-2",
          selected ? "shadow-[6px_6px_0_0_#000] -translate-y-0.5" : "shadow-[3px_3px_0_0_rgba(0,0,0,0.25)] hover:shadow-[4px_4px_0_0_rgba(0,0,0,0.4)]",
        ].join(" ")}
      >
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-black bg-white">
          {selected && <span className={`h-3 w-3 rounded-full ${highlight ? "border border-black bg-[#FFD11A]" : "bg-black"}`} />}
        </span>
        <span className="flex-1 min-w-0">
          <span className="flex flex-wrap items-center gap-1.5">
            <span className="block font-barlow text-sm font-extrabold uppercase leading-tight sm:text-base">{name}</span>
            {highlight && <Sparkles className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />}
            {save > 0.009 && (
              <span className={`rounded-full border border-black px-1.5 py-0.5 text-[9px] font-black leading-none bg-[#FFD11A] text-black`}>
                Du sparst {euro(save)}
              </span>
            )}
          </span>
          <span className={`block text-[10px] font-semibold leading-tight sm:text-xs ${highlight ? "text-white/85" : "text-black/75"}`}>
            {t.blueberry}× Blueberry Flow + {t.watermelon}× Watermelon Flex{t.key !== "box" ? ` · ${t.freeShipping ? "versandkostenfrei" : "zzgl. Versand"}` : ""}
          </span>
          {(t.key === "four" || t.key === "box") && (
            <span className={`mt-0.5 block text-[10px] font-semibold leading-tight sm:text-xs ${highlight ? "text-white/85" : "text-black/75"}`}>
              {tierOfferSubline(t)}
            </span>
          )}
        </span>
        <span className="text-right shrink-0">
          <span className={`block text-[10px] font-semibold leading-tight ${highlight ? "text-white/75" : "text-black/60"}`}>
            statt <span className="line-through decoration-2">{euro(t.compareAt)}</span>
          </span>
          <span className="block font-barlow text-base font-extrabold sm:text-lg">{euro(t.price)}</span>
          {t.key !== "four" && t.key !== "box" && (
            <span className={`block text-[11px] font-semibold ${highlight ? "text-white/85" : "text-black/70"}`}>{euro(tierPerCan(t))} / Dose</span>
          )}
        </span>
      </button>
      {highlight && (
        <span className="absolute -top-2.5 right-3 z-20 inline-flex items-center rounded-full border-2 border-black bg-white px-2 py-0.5 text-[9px] font-black uppercase leading-none shadow-[2px_2px_0_0_#000] sm:text-[10px]">
          Beliebteste Wahl
        </span>
      )}
    </div>
  );
};

/* ---------------- Seite ---------------- */

const CampaignProductBody = ({ c }: { c: CampaignProductContent }) => {
  const { phase, selected, setSelected, tierName, buy } = useOffer();
  const shop = useProductPage("watermelon-flex");
  const faqs = useCampaignFaqs();
  const current = CAMPAIGN.tiers.find((t) => t.key === selected)!;
  const orderable = tierIsOrderable(current);
  const buyPanel = useRef<HTMLDivElement>(null);
  const watch = useMemo(() => [buyPanel], []);

  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [storyOpen, setStoryOpen] = useState(false);
  const [activeCompare, setActiveCompare] = useState(0);
  const touchStart = useRef<number | null>(null);
  const compareSlideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [compareSlideHeight, setCompareSlideHeight] = useState<number | undefined>(undefined);
  useLayoutEffect(() => {
    const el = compareSlideRefs.current[activeCompare];
    if (!el) return;
    const update = () => setCompareSlideHeight(el.offsetHeight);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [activeCompare]);

  const scrollToBuy = () => buyPanel.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="min-h-screen" style={{ backgroundColor: LIGHTBLUE }}>
      <Helmet>
        <title>{c.metaTitle}</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="description" content={c.metaDescription} />
      </Helmet>
      <Navbar />

      <main className="product-page-design pt-24 md:pt-28 lg:pt-32">
        {/* ===== Produkt: Galerie + Kaufbereich ===== */}
        <section className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-12 lg:items-start">
            <Gallery lead={c.leadFlavor} hero={c.heroImage && (!c.heroImage.xmasOnly || phase.phase === "xmas") ? c.heroImage : undefined} custom={c.gallery} />

            <div ref={buyPanel} id="angebot" className="flex flex-col scroll-mt-28">
              <div className="text-left">
                <p className="mb-2 inline-block rounded-full border-2 border-black bg-white px-3 py-1 text-xs font-black uppercase shadow-[2px_2px_0_0_#000]">
                  {phase.phase === "xmas" ? "Xmas-Special" : "Lagerräumung"}
                </p>
                <h1 className="font-barlow font-extrabold leading-[0.95] text-pop text-primary-foreground text-4xl sm:text-5xl mb-4">
                  <span style={{ color: "#7c5cff" }}>BLUEBERRY FLOW</span> <span style={{ color: "#facc15" }}>+</span>{" "}
                  <span style={{ color: "#ff6b9d" }}>WATERMELON FLEX</span>
                </h1>
                <p className="text-foreground/90 text-base md:text-lg font-bold leading-relaxed">{c.subline}</p>
              </div>

              <div className="flex flex-wrap gap-2 mt-6 justify-start">
                {["ohne Nikotin", "ohne Koffein", "echte Kräuter", "deutsche Marke"].map((b) => (
                  <span key={b} className="bg-white border-2 border-black rounded-full px-2.5 py-1 text-[11px] font-bold shadow-[2px_2px_0_0_#000]">
                    {b}
                  </span>
                ))}
              </div>

              <div className="flex items-center justify-start gap-2 mt-4 min-h-6">
                {shop.productId && <LooxRating productId={shop.productId} />}
              </div>

              <div className="mt-4 flex items-start gap-2 rounded-xl border-2 border-black bg-white px-3 py-2 text-sm font-bold">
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
                <p className="mt-3 flex items-center gap-2 text-sm font-bold">
                  <Gift className="h-4 w-4 shrink-0" aria-hidden="true" /> {phase.xmasExtra}
                </p>
              )}

              <h2 className="font-barlow font-extrabold text-base mt-6 mb-3">DEINE BOX WÄHLEN</h2>
              <p className="-mt-2 mb-3 text-xs font-semibold text-foreground/75">Jede Box: Blueberry Flow und Watermelon Flex je zur Hälfte.</p>
              <div role="group" aria-label="Box auswählen" className="space-y-3 sm:space-y-4 pt-2 mb-8">
                {VISIBLE_CAMPAIGN_TIERS.map((t) => (
                  <TierOption key={t.key} t={t} name={`${tierName(t)} · ${tierCans(t)} Dosen`} selected={t.key === selected} onSelect={() => setSelected(t.key)} />
                ))}
              </div>

              <p className="text-xs font-bold leading-relaxed mb-4">
                Verfügbar ⚡ · in 2 bis 5 Werktagen bei dir <span className="font-semibold text-muted-foreground">· inkl. MwSt.</span>
              </p>
              <PurchaseBadges className="mb-3" />
              <button
                type="button"
                onClick={() => buy()}
                disabled={!orderable}
                className="comic-btn w-full min-h-12 text-center py-3 font-extrabold text-sm sm:text-base disabled:cursor-not-allowed disabled:opacity-60"
                style={{ backgroundColor: "#000", color: "#fff" }}
              >
                {orderable ? `IN DEN WARENKORB – ${euro(current.price)}` : "BALD BESTELLBAR"}
              </button>
              <FreeShippingStatus selectedPrice={current.freeShipping ? Math.max(current.price, 34.9) : current.price} />

              <ul className="pt-4 space-y-2 text-xs font-semibold">
                {["Versand mit DHL nach DE, AT und CH", "14 Tage Widerrufsrecht", "Sichere Zahlung mit PayPal, Klarna und Kreditkarte"].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-yellow-400 border-2 border-black flex items-center justify-center shrink-0">
                      <Check className="w-2.5 h-2.5" />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
              <div className="mt-3">
                <PaymentLogos compact size="md" />
              </div>
              <ProductPromise />
            </div>
          </div>
        </section>

        {c.topSection}
        {phase.phase === "xmas" && c.xmasSection}

        {/* Kein Sorten-Banner: Die Banner der Produktseiten tragen Claims („abheben“, „Fokus finden“), die das Briefing ausschließt. */}
        {/* ===== Was steckt in der Box ===== */}
        <section className="mx-auto w-full max-w-[1300px] px-4 sm:px-6 py-12 md:py-16 lg:py-20">
          <div className="rounded-3xl border-4 border-black shadow-[8px_8px_0_0_#000] p-5 sm:p-8 lg:p-10" style={{ backgroundColor: "#ffd618" }}>
            <h2 className="font-barlow font-extrabold section-title text-center mb-6 md:mb-8 leading-none">WAS STECKT IN DER BOX?</h2>
            <p className="text-center text-sm md:text-base text-foreground/80 leading-relaxed mb-6 md:mb-8">
              Zwei Sorten FOQUZ, je zur Hälfte – die moderne Riechdose für deinen kurzen Refresh-Moment.
            </p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-stretch">
              {FLAVORS.map((f) => (
                <ComicBox key={f.name} title={<span style={{ color: f.color }} className="text-pop">{f.name}</span>} className="flex flex-col">
                  <div className="flex items-start gap-4">
                    <img src={f.can} alt={`FOQUZ ${f.name}`} loading="lazy" className="h-28 w-auto shrink-0" />
                    <div className="text-sm md:text-base text-foreground/80 leading-relaxed">
                      <p className="font-extrabold uppercase tracking-wide text-foreground mb-1">Duft</p>
                      <p>{f.scent}</p>
                    </div>
                  </div>
                  <p className="font-extrabold uppercase tracking-wide text-foreground mt-4 mb-2 text-sm">Was drin ist</p>
                  <ul className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm sm:grid-cols-3">
                    {f.ingredients.map((ing) => (
                      <li key={ing} className="flex items-center gap-2 leading-snug">
                        <Check className="w-4 h-4 text-green-600 shrink-0" />
                        {ing}
                      </li>
                    ))}
                  </ul>
                </ComicBox>
              ))}
            </div>
            <div className="max-w-3xl mx-auto mt-6 md:mt-8 text-center text-sm md:text-base text-foreground/80 leading-relaxed space-y-3">
              <p>
                <span className="font-extrabold uppercase text-foreground">Anwendung: </span>
                Dose öffnen. Kurz riechen. Wieder verschließen. Bei Bedarf wiederholen.
              </p>
              <p className="font-bold text-foreground">Kein Energy Drink. Kein Kaffee. Kein Nikotin. Kein Getränk nötig.</p>
              <p>FOQUZ enthält kein Koffein – du entscheidest selbst, wann dein Moment beginnt und wann er vorbei ist.</p>
            </div>
          </div>
        </section>

        {/* ===== Thailändische Riechtradition ===== */}
        <section className="container mx-auto px-4 sm:px-6 py-12 md:py-16 lg:py-20">
          <h2 className="font-barlow font-extrabold section-title text-center mb-6 md:mb-8 leading-none">
            THAILÄNDISCHE RIECHTRADITION
            <br />
            TRIFFT FOQUZ
          </h2>
          <div className="max-w-3xl mx-auto text-sm md:text-base text-foreground/80 leading-relaxed">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 md:divide-x md:divide-foreground/20">
              <div className="text-center md:px-6">
                <p className="font-extrabold uppercase tracking-wide text-foreground mb-1">Die Inspiration</p>
                <p>Die Idee von FOQUZ ist von Ya Dom – auch Yadom genannt – inspiriert, einem bekannten thailändischen Riechprodukt. In Thailand gehört Ya Dom für viele Menschen zum Alltag und ist klein genug, um überall dabei zu sein.</p>
              </div>
              <div className="text-center md:px-6">
                <p className="font-extrabold uppercase tracking-wide text-foreground mb-1">Neu interpretiert</p>
                <p>Wir haben diese Idee neu interpretiert: mit fruchtigen Duftwelten, starken Designs und einem modernen Riech-Ritual für heute.</p>
              </div>
              <div className="text-center md:px-6">
                <p className="font-extrabold uppercase tracking-wide text-foreground mb-1">FOQUZ heute</p>
                <p>Klassische Kräuter- und Mentholprofile treffen bei FOQUZ auf Sorten wie Peach Party, Lemon Breezy, Thai Style, Watermelon Flex und Blueberry Flow.</p>
              </div>
            </div>
            <p className="text-center font-bold text-foreground mt-6 md:mt-8">Keine Vape. Kein Nasenspray. Kein Arzneimittel.</p>
            <p className="text-center mt-3">FOQUZ ist ein Erfrischungsprodukt zum Riechen – ohne Nikotin und ohne Koffein.</p>
          </div>
          <div className="max-w-3xl mx-auto mt-6 md:mt-8">
            <div className="rounded-2xl border-2 border-black bg-white shadow-[4px_4px_0_0_#000]">
              <button
                type="button"
                onClick={() => setStoryOpen((v) => !v)}
                aria-expanded={storyOpen}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 font-barlow font-extrabold uppercase tracking-wide text-foreground text-sm md:text-base"
              >
                Mehr zur Geschichte
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${storyOpen ? "rotate-180" : ""}`} />
              </button>
              {storyOpen && (
                <div className="px-4 sm:px-6 pb-5 text-sm md:text-base text-foreground/80 leading-relaxed space-y-4">
                  <p>Der Begriff setzt sich sinngemäß aus „ya“ für Medizin und „dom“ für riechen zusammen.</p>
                  <p>Bei unseren eigenen Straßeninterviews in Thailand kamen die fruchtigen FOQUZ-Düfte bei mehreren Befragten besonders gut an – gerade weil sie die klassische Duftwelt um moderne, fruchtige Noten erweitern.</p>
                </div>
              )}
            </div>
          </div>
          <div className="mt-8 md:mt-10 text-center">
            <h3 className="font-barlow font-extrabold text-2xl md:text-3xl mb-5 md:mb-6 leading-none">HOW TO FOQUZ</h3>
            <ul className="grid grid-cols-3 gap-1 sm:gap-2 md:gap-3 items-start justify-items-center max-w-xl mx-auto">
              {[
                { title: "1. DOSE AUF", icon: `${IMG}/how-to-step-1.svg` },
                { title: "2. NASE DRAUF", icon: `${IMG}/how-to-step-2.svg` },
                { title: "3. KURZ RIECHEN", icon: `${IMG}/how-to-step-3.svg` },
              ].map((s) => (
                <li key={s.title} className="flex flex-col items-center gap-2 text-sm sm:text-base font-semibold leading-snug">
                  <img src={s.icon} alt={s.title} className="w-16 h-16 md:w-24 md:h-24 shrink-0 object-contain" loading="lazy" />
                  <span className="block font-extrabold">{s.title}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ===== Vergleichs-Slider ===== */}
        <section className="flex flex-col justify-center py-8 md:py-16 lg:py-20 overflow-hidden" style={{ backgroundColor: "#de596a" }}>
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 w-full">
            <div className="pb-3">
              <div className="overflow-hidden transition-[height] duration-300 ease-out" style={{ height: compareSlideHeight }}>
                <div
                  onTouchStart={(e) => {
                    touchStart.current = e.touches[0].clientX;
                  }}
                  onTouchEnd={(e) => {
                    if (touchStart.current === null) return;
                    const distance = touchStart.current - e.changedTouches[0].clientX;
                    if (Math.abs(distance) > 40) setActiveCompare((cur) => (cur + (distance > 0 ? 1 : -1) + comparisons.length) % comparisons.length);
                    touchStart.current = null;
                  }}
                  className="flex items-start transition-transform duration-300 ease-out"
                  style={{ transform: `translateX(-${activeCompare * 100}%)` }}
                >
                  {comparisons.map((cmp, i) => (
                    <div key={cmp.heading} ref={(el) => { compareSlideRefs.current[i] = el; }} className="w-full shrink-0 px-2" aria-hidden={i !== activeCompare}>
                      <h2 className="font-barlow font-extrabold text-[1.75rem] sm:text-4xl md:text-5xl lg:text-6xl text-center text-black mb-5 md:mb-8 leading-none whitespace-nowrap">{cmp.heading}</h2>
                      <div className="relative grid gap-4 lg:grid-cols-2 lg:gap-8 items-stretch">
                        <span className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-16 h-16 lg:w-20 lg:h-20 rounded-full bg-black text-yellow-400 items-center justify-center font-barlow font-black text-2xl lg:text-3xl border-4 border-yellow-400 rotate-[-6deg]">
                          VS
                        </span>
                        <div className="relative h-full flex flex-col rounded-2xl md:rounded-3xl border-4 border-black p-4 sm:p-6 lg:p-8 shadow-[8px_8px_0_0_#000]" style={{ backgroundColor: "#ffd618" }}>
                          <h3 className="font-barlow font-black text-2xl md:text-3xl lg:text-4xl text-black leading-none mb-4 md:mb-6 text-center">{cmp.foquzTitle}</h3>
                          <div className="flex flex-1 min-w-0 flex-col items-center gap-3 sm:flex-row sm:gap-4">
                            <div className="flex h-44 sm:h-56 lg:h-64 w-full max-w-[220px] sm:w-[42%] sm:max-w-[260px] shrink-0 items-center justify-center">
                              <img src={`${IMG}/produkt-5er-einzeln-watermelon.webp`} alt="Original FOQUZ Riechdose" loading="lazy" className="h-full w-auto max-w-full object-contain" />
                            </div>
                            <ul className="min-w-0 space-y-3 md:space-y-4 w-full sm:flex-1">
                              {cmp.foquz.map((t) => (
                                <li key={t} className="flex items-center gap-2 md:gap-3 text-sm md:text-base font-bold text-black">
                                  <span className="w-6 h-6 md:w-8 md:h-8 rounded-full border-2 border-black flex items-center justify-center shrink-0" style={{ backgroundColor: "#c9e8fb" }}>
                                    <Check className="w-3.5 h-3.5 md:w-4 md:h-4 text-black" strokeWidth={3} />
                                  </span>
                                  <span className="leading-tight">{t}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                        <div className="relative h-full flex flex-col rounded-2xl md:rounded-3xl border-4 border-black bg-white p-4 sm:p-6 lg:p-8 shadow-[8px_8px_0_0_#000]">
                          <h3 className="font-barlow font-black text-2xl md:text-3xl lg:text-4xl text-black leading-none mb-4 md:mb-6 text-center">{cmp.compTitle}</h3>
                          <div className="flex flex-1 min-w-0 flex-col items-center gap-3 sm:flex-row sm:gap-4">
                            <div className="flex h-44 sm:h-56 lg:h-64 w-full max-w-[220px] sm:w-[42%] sm:max-w-[260px] shrink-0 items-center justify-center">
                              <img src={cmp.compImg} alt={cmp.compAlt} loading="lazy" className="h-full w-auto max-w-full object-contain" />
                            </div>
                            <ul className="min-w-0 space-y-3 md:space-y-4 w-full sm:flex-1">
                              {cmp.comp.map((t) => (
                                <li key={t} className="flex items-center gap-2 md:gap-3 text-sm md:text-base font-bold text-black">
                                  <span className="w-6 h-6 md:w-8 md:h-8 rounded-full border-2 border-black flex items-center justify-center shrink-0" style={{ backgroundColor: "#bdbdbd" }}>
                                    <X className="w-3.5 h-3.5 md:w-4 md:h-4 text-black" strokeWidth={3} />
                                  </span>
                                  <span className="leading-tight">{t}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                      {cmp.foquzFootnote && <p className="text-[11px] md:text-xs text-black/80 text-center mt-3 md:mt-4 leading-relaxed max-w-4xl mx-auto">{cmp.foquzFootnote}</p>}
                      {cmp.footnote && <p className="max-w-3xl mx-auto mt-3 md:mt-6 text-center text-[11px] md:text-xs font-semibold text-black/80 leading-snug">{cmp.footnote}</p>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-4 mt-4">
              <button
                type="button"
                onClick={() => setActiveCompare((activeCompare - 1 + comparisons.length) % comparisons.length)}
                aria-label="Vorheriger Vergleich"
                className="w-9 h-9 rounded-full bg-white border-2 border-black flex items-center justify-center shadow-[3px_3px_0_0_#000]"
              >
                <ChevronDown className="w-5 h-5 rotate-90" />
              </button>
              <div className="flex gap-2">
                {comparisons.map((cmp, i) => (
                  <button
                    key={cmp.heading}
                    type="button"
                    onClick={() => setActiveCompare(i)}
                    aria-label={`Vergleich ${i + 1}`}
                    className={`h-3 rounded-full border-2 border-black transition-all ${i === activeCompare ? "w-8 bg-yellow-400" : "w-3 bg-white"}`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setActiveCompare((activeCompare + 1) % comparisons.length)}
                aria-label="Nächster Vergleich"
                className="w-9 h-9 rounded-full bg-white border-2 border-black flex items-center justify-center shadow-[3px_3px_0_0_#000]"
              >
                <ChevronDown className="w-5 h-5 -rotate-90" />
              </button>
            </div>
            <p className="mt-3 text-center font-barlow font-bold text-[11px] md:text-xs tracking-[0.25em] text-white uppercase">Swipe für mehr Vergleiche</p>
          </div>
        </section>

        {/* ===== Der Moment ===== */}
        <section className="container mx-auto px-4 sm:px-6 py-12 md:py-16 lg:py-20">
          <h2 className="font-barlow font-extrabold section-title text-center mb-8 md:mb-12 leading-none">
            DOSE AUF.
            <br />
            KURZ RIECHEN.
          </h2>
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 max-w-5xl mx-auto items-center">
            <div className="rounded-2xl border-2 border-black shadow-[6px_6px_0_0_#000] overflow-hidden">
              <img src={`${IMG}/blueberry-lifestyle.webp`} alt="Mann hält die geöffnete Dose Blueberry Flow unter die Nase" className="w-full aspect-[6/5] object-cover" loading="lazy" />
            </div>
            <div>
              <span className="inline-block bg-yellow-400 border-2 border-black rounded-full px-4 py-1 text-sm font-black shadow-[3px_3px_0_0_#000] mb-3">FÜR ZWISCHENDURCH</span>
              <h3 className="font-barlow font-extrabold text-xl md:text-2xl mb-4 leading-tight">DEIN REFRESH-MOMENT. DIREKT BEIM RIECHEN.</h3>
              <p className="text-sm md:text-base text-foreground/80 leading-relaxed mb-4">
                FOQUZ ist eine Riechdose – kein Energy Drink, keine Vape und kein Nasenspray. Einfach vorsichtig unter die Nase halten, kurz riechen und wieder verschließen.
              </p>
              <ul className="space-y-3 text-sm md:text-base font-semibold">
                {["Schnell zur Hand", "Wiederverschließbar", "Passt in deine Hosentasche", "Ohne Nikotin. Ohne Koffein.", "Hält bis zu 4 Wochen", "Pflanzen und Aromen Mix*"].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full border-2 border-black flex items-center justify-center shrink-0" style={{ backgroundColor: "#ffd618" }}>
                      <Check className="w-4 h-4" />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[11px] md:text-xs font-semibold text-foreground/70">*Nur zum Riechen. Nicht zum Verzehr geeignet. Netz nicht entfernen.</p>
            </div>
          </div>
        </section>

        {/* ===== Kundenstimmen ===== */}
        <section className="py-12 md:py-16 lg:py-20" style={{ backgroundColor: "#de596a" }}>
          <div className="container mx-auto px-4">
            <h2 className="font-barlow font-extrabold text-3xl md:text-5xl text-center text-black mb-8 md:mb-12 leading-none">DAS SAGEN UNSERE KUNDEN</h2>
            <LooxReviews productId={shop.productId} embedded />
            <div className="text-center">
              <button type="button" onClick={scrollToBuy} className="comic-btn px-8 py-3 font-extrabold text-sm" style={{ backgroundColor: "#ffd618", color: "#000" }}>
                ZUR BOX-AUSWAHL
              </button>
            </div>
          </div>
        </section>

        {/* ===== FAQ ===== */}
        <section className="container mx-auto px-4 sm:px-6 py-12 md:py-16 lg:py-20">
          <h2 className="font-barlow font-extrabold text-3xl md:text-5xl text-center mb-8 md:mb-12 leading-none">HÄUFIGE FRAGEN</h2>
          <div className="max-w-3xl mx-auto space-y-4">
            {faqs.map((faq, i) => (
              <div key={faq.q} className="bg-white rounded-xl border-2 border-black shadow-[4px_4px_0_0_#000] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  aria-expanded={openFaq === i}
                  className="w-full min-h-14 flex items-center justify-between gap-4 p-4 md:p-5 text-left font-bold text-sm md:text-base leading-snug"
                >
                  {faq.q}
                  <span
                    className="w-6 h-6 rounded-full border-2 border-black flex items-center justify-center shrink-0 transition-transform"
                    style={{ backgroundColor: "#ffd618", transform: openFaq === i ? "rotate(180deg)" : "none" }}
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </span>
                </button>
                {openFaq === i && <p className="px-4 pb-4 text-sm text-foreground/80 leading-relaxed">{faq.a}</p>}
              </div>
            ))}
          </div>
        </section>
      </main>

      <LegalStrip />
      <Footer />
      <StickyBuyBar watch={watch} />
    </div>
  );
};

const CampaignProductPage = ({ content }: { content: CampaignProductContent }) => (
  <OfferProvider page={content.page} forcedPhase={content.forcedPhase} tierNames={content.tierNames}>
    <CampaignProductBody c={content} />
  </OfferProvider>
);

export default CampaignProductPage;
