import { useMemo, useRef, type ReactNode } from "react";
import { Helmet } from "react-helmet-async";
import { ArrowDown, Gift } from "lucide-react";
import Footer from "@/components/Footer";
import CampaignHeader from "../components/CampaignHeader";
import ImagePlaceholder from "../components/ImagePlaceholder";
import BrandGraphic, { type GraphicCan, type GraphicTone } from "../components/BrandGraphic";
import type { LucideIcon } from "lucide-react";
import OfferBox from "../components/OfferBox";
import StickyBuyBar from "../components/StickyBuyBar";
import {
  ComparisonSection,
  FaqSection,
  FlavorsSection,
  NoNicotineLine,
  ReviewsSection,
  SectionTitle,
  StepsSection,
  LegalStrip,
  useCampaignFaqs,
  type ComparisonRow,
} from "../components/Sections";
import { OfferProvider, useOffer } from "../offer";
import type { CampaignPage } from "../attribution";

export interface Occasion {
  title: string;
  /** Foto-Briefing für später (Name + Motiv). */
  placeholder: { name: string; motif: string };
  /** Illustrierte Grafik, solange es kein Foto gibt. */
  graphic?: { icons: LucideIcon[]; tone: GraphicTone; can?: GraphicCan };
}

export interface OfferPageContent {
  page: CampaignPage;
  path: string;
  metaTitle: string;
  headline: string;
  subline: string;
  intro: string;
  hero: ReactNode;
  occasionsTitle: string;
  occasions: Occasion[];
  comparison: { title: string; intro?: string; columns: string[]; rows: ComparisonRow[]; footnote: string };
  gift: { title: string; text: string; bullets: string[] };
}

const OfferPageBody = ({ c }: { c: OfferPageContent }) => {
  const { phase } = useOffer();
  const faqs = useCampaignFaqs();
  const topOffer = useRef<HTMLDivElement>(null);
  const bottomOffer = useRef<HTMLDivElement>(null);
  const watch = useMemo(() => [topOffer, bottomOffer], []);

  return (
    <div className="min-h-screen bg-[hsl(var(--foquz-lightblue))]/30 font-barlow">
      <Helmet>
        <title>{c.metaTitle}</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="description" content={c.intro} />
      </Helmet>
      <CampaignHeader />

      <main>
        {/* 1. Einstieg */}
        <section className="px-4 pb-6 pt-6 text-center">
          <h1 className="mx-auto max-w-xl text-[2rem] font-black uppercase leading-[1.05] md:text-5xl">{c.headline}</h1>
          <p className="mx-auto mt-3 max-w-md text-base font-bold">{c.subline}</p>
          <div className="mx-auto mt-4 max-w-md">{c.hero}</div>
          <p className="mx-auto mt-4 max-w-md text-base leading-relaxed">{c.intro}</p>
          <NoNicotineLine className="mt-4" />
          <div>
            <a href="#angebot" className="mt-5 inline-flex items-center gap-1 text-sm font-black uppercase underline">
              Zum Angebot <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </section>

        {/* 2. Drei Schritte */}
        <StepsSection title="In drei Schritten" />

        {/* 3. Offer-Box */}
        <section className="px-4 py-6">
          <OfferBox ref={topOffer} id="angebot" />
        </section>

        {/* 4. Anlässe */}
        <section className="px-4 py-10">
          <SectionTitle>{c.occasionsTitle}</SectionTitle>
          <div className="mx-auto mt-6 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-3">
            {c.occasions.map((o) => (
              <figure key={o.title}>
                {o.graphic ? (
                  <BrandGraphic {...o.graphic} aspect="4 / 5" label={`Illustration: ${o.title}`} />
                ) : (
                  <ImagePlaceholder name={o.placeholder.name} width={800} height={1000} motif={o.placeholder.motif} />
                )}
                <figcaption className="mt-1 text-center text-sm font-black uppercase leading-tight">{o.title}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* 5. Die zwei Sorten */}
        <FlavorsSection />

        {/* 6. Vergleich */}
        <ComparisonSection {...c.comparison} />

        {/* 7. Verschenken – nur in Phase 1 */}
        {phase.phase === "xmas" && (
          <section className="px-4 py-10">
            <div className="comic-card mx-auto max-w-xl bg-secondary p-5 text-center">
              <Gift className="mx-auto h-8 w-8" aria-hidden="true" />
              <h2 className="mt-2 text-2xl font-black uppercase leading-tight">{c.gift.title}</h2>
              <p className="mt-2 font-semibold">{c.gift.text}</p>
              <ul className="mt-3 flex flex-wrap justify-center gap-2">
                {c.gift.bullets.map((b) => (
                  <li key={b} className="rounded-full border-2 border-black bg-white px-3 py-1 text-sm font-bold">{b}</li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* 8. Bewertungen */}
        <ReviewsSection />

        {/* 9. Häufige Fragen */}
        <FaqSection items={faqs} />

        {/* 10. Zweite Offer-Box */}
        <section className="px-4 py-6">
          <OfferBox ref={bottomOffer} id="angebot-unten" />
        </section>
      </main>

      <LegalStrip />
      <Footer />
      <StickyBuyBar watch={watch} />
    </div>
  );
};

const OfferPage = ({ content }: { content: OfferPageContent }) => (
  <OfferProvider page={content.page}>
    <OfferPageBody c={content} />
  </OfferProvider>
);

export default OfferPage;
