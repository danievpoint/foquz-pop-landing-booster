import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Check, ChevronDown, Star, X } from "lucide-react";
import howto1 from "@/assets/howto-icon-01.svg";
import howto2 from "@/assets/howto-icon-02.svg";
import howto3 from "@/assets/howto-icon-03.svg";
import { CAMPAIGN } from "../config";
import { useOffer } from "../offer";

export const SectionTitle = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <h2 className={`text-center text-2xl font-black uppercase leading-tight md:text-3xl ${className}`}>{children}</h2>
);

/** Pflichtzeile laut Briefing: auf jeder Seite sichtbar. */
export const NoNicotineLine = ({ className = "" }: { className?: string }) => (
  <p className={`inline-flex items-center gap-2 rounded-full border-2 border-black bg-white px-3 py-1 text-sm font-black uppercase ${className}`}>
    Ohne Nikotin. Ohne Koffein.
  </p>
);

/* ---------------- Drei Schritte ---------------- */

const STEPS = [
  { icon: howto1, title: "Deckel ab", text: "Dose aufschrauben." },
  { icon: howto2, title: "Kurz an die Nase", text: "Offen unter die Nase halten und einmal tief einatmen." },
  { icon: howto3, title: "Wieder zu", text: "Fest zuschrauben, damit der Duft lange frisch bleibt." },
];

export const StepsSection = ({ title = "So geht's: drei Schritte" }: { title?: string }) => (
  <section className="px-4 py-10">
    <SectionTitle>{title}</SectionTitle>
    <ol className="mx-auto mt-6 grid max-w-3xl grid-cols-3 gap-3">
      {STEPS.map((s, i) => (
        <li key={s.title} className="comic-card flex flex-col items-center gap-2 bg-white p-3 text-center">
          <img src={s.icon} alt="" width={64} height={64} loading="lazy" className="h-14 w-14" />
          <p className="text-xs font-black uppercase leading-tight">
            {i + 1}. {s.title}
          </p>
          <p className="hidden text-xs text-foreground/75 sm:block">{s.text}</p>
        </li>
      ))}
    </ol>
  </section>
);

/* ---------------- Die zwei Sorten ---------------- */

const FLAVORS = [
  {
    name: "Blueberry Flow",
    scent: "Beerig, rund, fruchtig.",
    detail: "Fruchtige Blaubeere trifft auf Menthol und den FOQUZ Pflanzen- und Aromenmix.",
    image: "/images/product-pages/product-new-blueberry.webp",
    color: "bg-[hsl(var(--foquz-blueberry))]",
    ingredients: ["Zitronengras", "Gewürznelke", "Weißdorn", "Süßholz", "Knöterichwurzel", "Osmanthusblüte", "Jasminblüte", "Menthol", "Blaubeeraroma"],
  },
  {
    name: "Watermelon Flex",
    scent: "Süß, leicht, sommerlich.",
    detail: "Saftige Wassermelone trifft auf Menthol und den FOQUZ Pflanzen- und Aromenmix.",
    image: "/images/product-pages/product-new-watermelon.webp",
    color: "bg-[hsl(var(--foquz-watermelon))]",
    ingredients: ["Zitronengras", "Gewürznelke", "Weißdorn", "Süßholz", "Knöterichwurzel", "Osmanthusblüte", "Jasminblüte", "Menthol", "Wassermelonenaroma"],
  },
];

export const FlavorsSection = () => (
  <section className="px-4 py-10">
    <SectionTitle>Die zwei Sorten</SectionTitle>
    <p className="mx-auto mt-2 max-w-md text-center text-sm text-foreground/75">In jeder Box steckt von beiden Sorten genau die Hälfte.</p>
    <div className="mx-auto mt-6 grid max-w-3xl gap-4 sm:grid-cols-2">
      {FLAVORS.map((f) => (
        <article key={f.name} className="comic-card overflow-hidden bg-white">
          <div className={`flex items-center gap-3 border-b-2 border-black p-3 ${f.color}`}>
            <img src={f.image} alt={`FOQUZ ${f.name}`} width={80} height={108} loading="lazy" decoding="async" className="h-24 w-auto" />
            <div className="text-white">
              <h3 className="text-xl font-black uppercase leading-tight">{f.name}</h3>
              <p className="font-bold">{f.scent}</p>
            </div>
          </div>
          <div className="space-y-2 p-3 text-sm">
            <p>{f.detail}</p>
            <p className="text-xs font-black uppercase">Was drin ist</p>
            <p className="text-xs leading-relaxed text-foreground/80">{f.ingredients.join(" · ")}</p>
          </div>
        </article>
      ))}
    </div>
  </section>
);

/* ---------------- Vergleich ---------------- */

export interface ComparisonRow {
  label: string;
  /** Werte je Spalte: true = ✓, false = ✕, String = Freitext. */
  values: Array<boolean | string>;
}

export const ComparisonSection = ({
  title,
  columns,
  rows,
  footnote,
  intro,
}: {
  title: string;
  columns: string[];
  rows: ComparisonRow[];
  footnote?: string;
  intro?: string;
}) => (
  <section className="px-4 py-10">
    <SectionTitle>{title}</SectionTitle>
    {intro && <p className="mx-auto mt-2 max-w-md text-center text-sm text-foreground/75">{intro}</p>}
    <div className="comic-card mx-auto mt-6 max-w-2xl overflow-hidden bg-white">
      <table className="w-full table-fixed text-sm">
        <thead>
          <tr className="border-b-2 border-black">
            <th className={`${columns.length > 2 ? "w-[34%]" : "w-[38%]"} p-2`} />
            {columns.map((c, i) => (
              <th key={c} className={`hyphens-auto break-words px-1 py-2 text-[11px] font-black uppercase leading-tight ${i === 0 ? "bg-secondary" : ""}`} lang="de">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className="border-b border-black/15 last:border-0">
              <th scope="row" className="p-2 text-left text-xs font-bold leading-snug">{r.label}</th>
              {r.values.map((v, i) => (
                <td key={i} className={`p-2 text-center text-xs ${i === 0 ? "bg-secondary/25 font-bold" : ""}`}>
                  {v === true ? <Check className="mx-auto h-5 w-5 text-green-700" aria-label="ja" /> : v === false ? <X className="mx-auto h-5 w-5 text-red-600" aria-label="nein" /> : v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    {footnote && <p className="mx-auto mt-2 max-w-2xl text-[11px] leading-snug text-foreground/60">{footnote}</p>}
  </section>
);

/* ---------------- Bewertungen ---------------- */

/** Echte Kundenstimmen aus Loox (übernommen aus dem Advertorial). */
const REVIEWS = [
  { stars: 4, text: "Benutze sie meistens in einer kurzen Pause am Schreibtisch.", name: "Theresa L." },
  { stars: 5, text: "Dachte erst, brauch ich sowas? Benutz es jetzt jeden Tag haha.", name: "Mia S." },
  { stars: 4, text: "Eine Dose für die Tasche, eine fürs Büro, eine bleibt daheim. Passt.", name: "David B." },
  { stars: 5, text: "Einfach nicht mehr wegzudenken vom Schreibtisch.", name: "Kai S." },
];

const Stars = ({ n }: { n: number }) => (
  <span className="inline-flex" aria-label={`${n} von 5 Sternen`}>
    {Array.from({ length: 5 }, (_, i) => (
      <Star key={i} className={`h-4 w-4 ${i < n ? "fill-secondary text-black" : "text-black/25"}`} aria-hidden="true" />
    ))}
  </span>
);

export const ReviewsSection = ({ title = "Das sagen Kunden" }: { title?: string }) => {
  const { rating, count, asOf } = CAMPAIGN.reviews;
  return (
    <section className="px-4 py-10">
      <SectionTitle>{title}</SectionTitle>
      <p className="mt-2 text-center text-sm font-bold">
        <Stars n={Math.round(rating)} /> {rating.toFixed(1).replace(".", ",")} von 5 · {count} Bewertungen
      </p>
      <p className="text-center text-xs text-foreground/60">verifizierte Käufe über Loox, alle Sorten, Stand {asOf}</p>
      <div className="mx-auto mt-6 grid max-w-3xl gap-3 sm:grid-cols-2">
        {REVIEWS.map((r) => (
          <figure key={r.name} className="comic-card bg-white p-4">
            <Stars n={r.stars} />
            <blockquote className="mt-2 font-semibold leading-snug">„{r.text}“</blockquote>
            <figcaption className="mt-2 text-xs text-foreground/70">{r.name} · ✓ verifizierter Kauf</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
};

/* ---------------- Grenzen ---------------- */

export const LimitsSection = () => (
  <section className="mx-auto max-w-2xl px-4 py-8">
    <h2 className="text-xl font-black uppercase">Wo die Riechdose an ihre Grenzen kommt</h2>
    <p className="mt-3 leading-relaxed">
      Eine Duftpause ersetzt keinen Schlaf. Wer dauerhaft zu wenig schläft, löst das nicht mit einem Duft und auch nicht mit Kaffee. Und bei
      gereizter oder erkälteter Nase gilt: lieber eine Pause einlegen.
    </p>
    <p className="mt-3 leading-relaxed">Für den Moment zwischendurch, im Meeting, auf der langen Autofahrt oder im Zug ist sie dagegen genau richtig.</p>
  </section>
);

/* ---------------- Häufige Fragen ---------------- */

export interface FaqItem {
  q: string;
  a: ReactNode;
}

export function useCampaignFaqs(): FaqItem[] {
  const { phase } = useOffer();
  return [
    {
      q: "Was ist das?",
      a: "Eine kleine Riechdose mit getrockneten Kräutern, Blüten, Menthol und Fruchtaroma. Deckel ab, kurz daran riechen, wieder zu. Sie wird gerochen, nicht gegessen, getrunken oder geschnupft.",
    },
    {
      q: "Ist das legal?",
      a: "Ja. FOQUZ ist ein frei verkäufliches Lifestyle-Produkt zum Riechen. Es enthält kein Nikotin und keine verbotenen Substanzen. Bitte nur wie vorgesehen verwenden und die Hinweise auf dem Etikett beachten.",
    },
    {
      q: "Macht es süchtig?",
      a: "Nein. FOQUZ enthält kein Nikotin und kein Koffein. Es sind keine abhängig machenden Wirkstoffe zugesetzt.",
    },
    {
      q: "Wie lange hält eine Dose?",
      a: "Nach dem Öffnen bis zu 3 Monate. Wenn du sie regelmäßig nutzt, tauschst du sie am besten nach etwa 4 Wochen. Nach jeder Nutzung fest zuschrauben, dann bleibt der Duft länger.",
    },
    {
      q: "Kann ich es bei Asthma oder Allergien nutzen?",
      a: "Nein. Bei Allergien gegen enthaltene Bestandteile, bei Asthma oder Überempfindlichkeit FOQUZ nicht verwenden. Nicht für Kinder unter 6 Jahren.",
    },
    {
      q: "Ist FOQUZ ein Arzneimittel?",
      a: "Nein. FOQUZ ist kein Arzneimittel und kein Medizinprodukt und dient nicht zur Behandlung von Erkältung oder Allergie. Es ist ein Lifestyle-Produkt zum Riechen.",
    },
    {
      q: "Wie schnell kommt die Bestellung?",
      a: (
        <>
          Versand mit DHL, in der Regel in 2 bis 5 Werktagen bei dir. Ab 29 € versandkostenfrei.
          {phase.phase === "xmas" && ` ${phase.deliveryNote}`}
        </>
      ),
    },
  ];
}

export const FaqSection = ({ items, title = "Häufige Fragen" }: { items: FaqItem[]; title?: string }) => (
  <section className="px-4 py-10">
    <SectionTitle>{title}</SectionTitle>
    <div className="mx-auto mt-6 max-w-2xl space-y-3">
      {items.map((f) => (
        <details key={f.q} className="comic-card group bg-white">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 font-black [&::-webkit-details-marker]:hidden">
            {f.q}
            <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="px-4 pb-4 text-sm leading-relaxed text-foreground/85">{f.a}</div>
        </details>
      ))}
    </div>
  </section>
);

/* ---------------- Rechtliches über der Shop-Fußzeile ---------------- */

export const LegalStrip = ({ ad = false }: { ad?: boolean }) => (
  <div className="mx-auto max-w-2xl px-4 pb-28 pt-6 text-center text-xs leading-relaxed text-foreground/65">
    {ad && (
      <p className="mb-2">
        Anzeige. Dieser Beitrag ist Werbung der FOQUZ GmbH, Gewerbering am Brand 8, 82549 Königsdorf. Er ersetzt keine ärztliche Beratung.
      </p>
    )}
    <p>
      Alle Preise inkl. MwSt. „Einzeln“ = Summe der Einzeldosenpreise ({"7,49 €"} je Dose). FOQUZ ist kein Arzneimittel und kein Medizinprodukt.
    </p>
    <p className="mt-2 space-x-3">
      <Link to="/impressum" className="underline">Impressum</Link>
      <Link to="/datenschutz" className="underline">Datenschutz</Link>
      <Link to={CAMPAIGN.guaranteeUrl} className="underline">Garantiebedingungen</Link>
      <Link to="/agb" className="underline">AGB</Link>
    </p>
  </div>
);
