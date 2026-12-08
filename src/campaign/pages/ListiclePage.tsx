import { useMemo, useRef, type ReactNode, type RefObject } from "react";
import { Helmet } from "react-helmet-async";
import { Check, X } from "lucide-react";
import Footer from "@/components/Footer";
import CampaignHeader from "../components/CampaignHeader";
import ImagePlaceholder from "../components/ImagePlaceholder";
import BrandGraphic, { type GraphicCan, type GraphicTone } from "../components/BrandGraphic";
import type { LucideIcon } from "lucide-react";
import OfferBox from "../components/OfferBox";
import StickyBuyBar from "../components/StickyBuyBar";
import {
  FaqSection,
  LegalStrip,
  LimitsSection,
  NoNicotineLine,
  ReviewsSection,
  StepsSection,
  type FaqItem,
} from "../components/Sections";
import { CAMPAIGN, tierByKey } from "../config";
import { OfferProvider, useOffer } from "../offer";
import type { CampaignPage } from "../attribution";

/* ---------- Bausteine des Artikels ---------- */

export type ArticleImageBlock = { type: "image"; src?: string; alt: string; caption?: string; credit?: { name: string; url: string }; placeholder?: { name: string; width: number; height: number; motif: string }; graphic?: { icons: LucideIcon[]; tone: GraphicTone; can?: GraphicCan; heading?: string } };

export type Block =
  | { type: "p"; text: ReactNode }
  | { type: "item"; n: number; title: string; body: ReactNode[]; image?: ArticleImageBlock }
  | { type: "explain"; title: string; points: Array<{ term: string; text: string }> }
  | { type: "quote"; text: string }
  | { type: "checklist"; title: string; points: Array<{ title: string; text: string }> }
  | { type: "methods"; title: string; criteria: string[]; rows: Array<{ label: string; values: Array<"y" | "n" | "~">; highlight?: boolean }>; note?: string }
  | { type: "h2"; text: string }
  | ArticleImageBlock
  | { type: "offer" };

export interface ListicleContent {
  page: CampaignPage;
  metaTitle: string;
  kicker: string;
  title: string;
  lead: string;
  readingTime: string;
  hero: Extract<Block, { type: "image" }>;
  blocks: Block[];
  faqs: FaqItem[];
  conclusion: (tierName: string) => { title: string; text: string; tip: string };
}

const Mark = ({ v }: { v: "y" | "n" | "~" }) =>
  v === "y" ? <Check className="mx-auto h-5 w-5 text-green-700" aria-label="ja" /> : v === "n" ? <X className="mx-auto h-5 w-5 text-red-600" aria-label="nein" /> : <span aria-label="teilweise">~</span>;

const isUnsplash = (src: string) => src.startsWith("https://images.unsplash.com/");
const isLocal = (src: string) => src.startsWith("/");
/** Bild-URL in Breite w: Unsplash (3:2 zugeschnitten), Shopify-CDN oder eigene Datei (unverändert). */
const sized = (src: string, w: number) =>
  isUnsplash(src) ? `${src}?auto=format&fit=crop&q=75&w=${w}&h=${Math.round((w * 2) / 3)}` : isLocal(src) ? src : `${src}&width=${w}`;

const ArticleImage = ({ b, priority = false }: { b: Extract<Block, { type: "image" }>; priority?: boolean }) => (
  <figure className="my-6">
    {b.src ? (
      <img
        src={sized(b.src, 750)}
        srcSet={isLocal(b.src) ? undefined : `${sized(b.src, 480)} 480w, ${sized(b.src, 750)} 750w, ${sized(b.src, 1080)} 1080w`}
        sizes="(max-width: 680px) 100vw, 640px"
        width={750}
        height={isUnsplash(b.src) ? 500 : 750}
        alt={b.alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className="w-full rounded-xl border-2 border-black"
      />
    ) : b.graphic ? (
      <BrandGraphic {...b.graphic} aspect={b.placeholder ? `${b.placeholder.width} / ${b.placeholder.height}` : "3 / 2"} label={b.alt} />
    ) : (
      b.placeholder && <ImagePlaceholder {...b.placeholder} />
    )}
    {(b.caption || b.credit) && (
      <figcaption className="mt-2 text-sm text-foreground/65">
        {b.caption}
        {b.credit && (
          <span className="block text-xs">
            Foto:{" "}
            <a href={`${b.credit.url}?utm_source=foquz&utm_medium=referral`} target="_blank" rel="noopener noreferrer" className="underline">
              {b.credit.name}
            </a>{" "}
            / <a href="https://unsplash.com/?utm_source=foquz&utm_medium=referral" target="_blank" rel="noopener noreferrer" className="underline">Unsplash</a>
          </span>
        )}
      </figcaption>
    )}
  </figure>
);

const BlockView = ({ b, offerRef }: { b: Block; offerRef: RefObject<HTMLDivElement> }) => {
  switch (b.type) {
    case "p":
      return <p className="my-4 leading-relaxed">{b.text}</p>;
    case "h2":
      return <h2 className="mb-3 mt-10 text-2xl font-black leading-tight">{b.text}</h2>;
    case "item":
      return (
        <section className="mt-10">
          <h2 className="flex items-start gap-3 text-2xl font-black leading-tight">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-black bg-secondary text-lg">{b.n}</span>
            <span>{b.title}</span>
          </h2>
          {b.image && <ArticleImage b={b.image} />}
          {b.body.map((t, i) => (
            <p key={i} className="my-4 leading-relaxed">{t}</p>
          ))}
        </section>
      );
    case "explain":
      return (
        <aside className="my-6 rounded-xl border-2 border-black bg-[hsl(var(--foquz-lightblue))] p-4">
          <p className="text-sm font-black uppercase">{b.title}</p>
          <ul className="mt-2 space-y-2 text-base leading-relaxed">
            {b.points.map((p) => (
              <li key={p.term}><strong>{p.term}:</strong> {p.text}</li>
            ))}
          </ul>
        </aside>
      );
    case "quote":
      return <blockquote className="my-6 border-l-4 border-primary pl-4 text-xl font-bold leading-snug">„{b.text}“</blockquote>;
    case "checklist":
      return (
        <div className="my-6">
          <p className="text-lg font-black">{b.title}</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {b.points.map((p) => (
              <li key={p.title} className="flex gap-2 rounded-lg border-2 border-black bg-white p-3">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-green-700" aria-hidden="true" />
                <span><strong className="block">{p.title}</strong><span className="text-sm text-foreground/75">{p.text}</span></span>
              </li>
            ))}
          </ul>
        </div>
      );
    case "methods":
      return (
        <div className="my-6">
          <p className="text-lg font-black">{b.title}</p>
          <div className="mt-3 overflow-hidden rounded-xl border-2 border-black bg-white">
            <table className="w-full table-fixed text-sm">
              <thead>
                <tr className="border-b-2 border-black">
                  <th className="w-[28%] p-2" />
                  {b.criteria.map((c) => (
                    <th key={c} className="p-1.5 text-[11px] font-black uppercase leading-tight">{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.rows.map((r) => (
                  <tr key={r.label} className={`border-b border-black/15 last:border-0 ${r.highlight ? "bg-secondary/40 font-black" : ""}`}>
                    <th scope="row" className="p-2 text-left text-xs font-bold">{r.label}</th>
                    {r.values.map((v, i) => (
                      <td key={i} className="p-2 text-center"><Mark v={v} /></td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {b.note && <p className="mt-3 leading-relaxed">{b.note}</p>}
        </div>
      );
    case "image":
      return <ArticleImage b={b} />;
    case "offer":
      return (
        <div className="-mx-1 my-8">
          <OfferBox ref={offerRef} id="angebot" eyebrow="Leser-Angebot" />
        </div>
      );
  }
};

const ListicleBody = ({ c }: { c: ListicleContent }) => {
  const { tierName } = useOffer();
  const articleOffer = useRef<HTMLDivElement>(null);
  const endOffer = useRef<HTMLDivElement>(null);
  const watch = useMemo(() => [articleOffer, endOffer], []);
  const box = tierByKey(CAMPAIGN.defaultTier);
  const conclusion = c.conclusion(tierName(box));

  return (
    <div className="min-h-screen bg-white font-barlow">
      <Helmet>
        <title>{c.metaTitle}</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="description" content={c.lead} />
      </Helmet>
      <CampaignHeader />

      <main>
        <article className="mx-auto max-w-[640px] px-4 pt-4 text-[17px] leading-relaxed text-foreground">
          <p className="text-xs font-bold uppercase tracking-wide text-foreground/60">Anzeige · Ein Beitrag von FOQUZ</p>
          <p className="mt-4 text-sm font-black uppercase text-primary">{c.kicker}</p>
          <h1 className="mt-1 text-[1.85rem] font-black leading-[1.1] md:text-4xl">{c.title}</h1>
          <p className="mt-3 text-lg font-semibold leading-snug text-foreground/85">{c.lead}</p>
          <p className="mt-3 text-sm text-foreground/60">FOQUZ · Lesezeit {c.readingTime}</p>
          <ArticleImage b={c.hero} priority />
          {c.blocks.map((b, i) => (
            <BlockView key={i} b={b} offerRef={articleOffer} />
          ))}
          <div className="mt-8 text-center"><NoNicotineLine /></div>
        </article>

        <ReviewsSection />
        <LimitsSection />
        <StepsSection />
        <FaqSection items={c.faqs} />

        <section className="mx-auto max-w-[640px] px-4 py-8 text-[17px] leading-relaxed">
          <div className="rounded-xl border-2 border-black bg-[hsl(var(--foquz-lightblue))] p-5">
            <h2 className="text-2xl font-black">{conclusion.title}</h2>
            <p className="mt-3">{conclusion.text}</p>
            <p className="mt-3 font-bold">{conclusion.tip}</p>
          </div>
          <div className="mt-6">
            <OfferBox ref={endOffer} id="angebot-fazit" eyebrow="Leser-Angebot" />
          </div>
        </section>
      </main>

      <LegalStrip ad />
      <Footer />
      <StickyBuyBar watch={watch} />
    </div>
  );
};

const ListiclePage = ({ content }: { content: ListicleContent }) => (
  <OfferProvider page={content.page}>
    <ListicleBody c={content} />
  </OfferProvider>
);

export default ListiclePage;
