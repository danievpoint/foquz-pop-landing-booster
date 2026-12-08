import type { LucideIcon } from "lucide-react";

export type GraphicTone = "watermelon" | "blueberry" | "thai";
export type GraphicCan = "watermelon" | "blueberry";

const TONE: Record<GraphicTone, { bg: string; dot: string }> = {
  watermelon: { bg: "hsl(var(--foquz-watermelon))", dot: "hsl(var(--foquz-watermelon-light))" },
  blueberry: { bg: "hsl(var(--foquz-blueberry))", dot: "hsl(229 45% 72%)" },
  thai: { bg: "hsl(var(--foquz-thai))", dot: "hsl(var(--foquz-thai-light))" },
};

const CAN: Record<GraphicCan, { src: string; alt: string }> = {
  watermelon: { src: "/images/product-pages/product-new-watermelon.webp", alt: "Dose Watermelon Flex" },
  blueberry: { src: "/images/product-pages/product-new-blueberry.webp", alt: "Dose Blueberry Flow" },
};

interface Props {
  /** Symbole des Motivs; das erste ist groß, weitere klein darum herum. */
  icons: LucideIcon[];
  tone: GraphicTone;
  /** Optionale Produktdose, die ins Bild ragt. */
  can?: GraphicCan;
  /** Seitenverhältnis, z. B. "4 / 5" oder "3 / 2". */
  aspect: string;
  /** Beschreibung für Screenreader. */
  label: string;
  /** Optionaler Schriftzug im Bild. */
  heading?: string;
  className?: string;
}

/**
 * Illustrierte Grafik im FOQUZ-Comic-Stil (Markenfarbe, Rasterpunkte, Symbole, Produktdose).
 * Ersetzt Fotos, die es noch nicht gibt, ohne eine Szene vorzutäuschen.
 */
const BrandGraphic = ({ icons, tone, can, aspect, label, heading, className = "" }: Props) => {
  const [Main, ...rest] = icons;
  const t = TONE[tone];
  return (
    <div
      role="img"
      aria-label={label}
      className={`comic-card relative w-full overflow-hidden ${className}`}
      style={{
        aspectRatio: aspect,
        backgroundColor: t.bg,
        backgroundImage: `radial-gradient(${t.dot} 18%, transparent 19%)`,
        backgroundSize: "14px 14px",
      }}
    >
      {heading && (
        <p className="absolute left-3 right-3 top-3 z-10 text-center text-lg font-black uppercase leading-tight text-white drop-shadow-[2px_2px_0_#000] sm:text-2xl">
          {heading}
        </p>
      )}
      {rest.map((Icon, i) => {
        const pos = (heading
          ? ["left-[7%] top-[26%]", "right-[7%] top-[26%]", "left-[7%] bottom-[8%]", "right-[7%] bottom-[8%]", "left-[25%] bottom-[8%]", "right-[25%] bottom-[8%]"]
          : ["left-[7%] top-[7%]", "right-[7%] top-[7%]", "left-[7%] bottom-[7%]", "left-[42%] top-[7%]", "right-[7%] bottom-[7%]", "right-[7%] top-[42%]"])[i % 6];
        return (
          <span key={i} className={`absolute ${pos} grid h-9 w-9 place-items-center rounded-full border-2 border-black bg-white sm:h-12 sm:w-12`} aria-hidden="true">
            <Icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.5} />
          </span>
        );
      })}
      <span
        className={`absolute grid place-items-center rounded-full border-2 border-black bg-white shadow-[3px_3px_0_#000] ${
          can ? "left-[7%] top-[24%] h-[36%]" : `left-1/2 ${heading ? "top-[56%]" : "top-1/2"} h-[42%] -translate-x-1/2 -translate-y-1/2`
        } aspect-square`}
        aria-hidden="true"
      >
        <Main className="h-1/2 w-1/2" strokeWidth={2.25} />
      </span>
      {can && (
        <img
          src={CAN[can].src}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute bottom-[-4%] right-[2%] h-[58%] w-auto rotate-[8deg] drop-shadow-[4px_4px_0_rgba(0,0,0,0.35)]"
        />
      )}
    </div>
  );
};

export default BrandGraphic;
