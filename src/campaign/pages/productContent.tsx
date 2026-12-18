import { Check, Gift } from "lucide-react";
import type { CampaignProductContent } from "./CampaignProductPage";
import watermelonVorteile from "@/assets/foquz_product_image_watermelon_vorteile.png.asset.json";
import watermelonInhaltsstoffe from "@/assets/foquz_product_image_watermelon_inhaltsstoffe.webp.asset.json";
import blueberryVorteile from "@/assets/foquz_product_image_blueberry_vorteile.png.asset.json";
import blueberryInhaltsstoffe from "@/assets/foquz_product_image_blueberry_inhaltsstoffe.webp.asset.json";
import januarVorratsBox from "@/assets/januar-vorrats-box.webp.asset.json";

/** Anwendungsbild der Produktseiten (bei beiden Sorten identisch). */
const ANWENDUNG = "https://cdn.shopify.com/s/files/1/1012/7609/0710/files/foquz_product_image_thai_anwendung.jpg?v=1788078644&width=1200";

/** Letzte drei Galeriebilder der Produktseiten Watermelon Flex und Blueberry Flow (Anwendung nur einmal). */
const WATERMELON_IMAGES = [
  { url: watermelonVorteile.url, alt: "Watermelon Flex – Das ist FOQUZ" },
  { url: ANWENDUNG, alt: "FOQUZ Anwendung" },
  { url: watermelonInhaltsstoffe.url, alt: "Watermelon Flex – Inhaltsstoffe" },
];
const BLUEBERRY_IMAGES = [
  { url: blueberryVorteile.url, alt: "Blueberry Flow – Das ist FOQUZ" },
  { url: blueberryInhaltsstoffe.url, alt: "Blueberry Flow – Inhaltsstoffe" },
];
const PRODUCT_PAGE_IMAGES = [...WATERMELON_IMAGES, ...BLUEBERRY_IMAGES];
/** Gaming führt mit Blueberry Flow, daher Blueberry zuerst. */
const PRODUCT_PAGE_IMAGES_BLUEBERRY_FIRST = [BLUEBERRY_IMAGES[0], WATERMELON_IMAGES[1], BLUEBERRY_IMAGES[1], WATERMELON_IMAGES[0], WATERMELON_IMAGES[2]];

/** Stockfoto (Unsplash-Lizenz, kostenlos kommerziell nutzbar), Foto: ELLA DON. */
const GAMING_PHOTO = "https://images.unsplash.com/photo-1636487658582-96efd1693bcb";

/** Gaming-Bezug als eigene Sektion direkt unter dem Kaufbereich von /gaming. */
const GamingSection = () => (
  <section className="container mx-auto px-4 sm:px-6 pt-12 md:pt-16">
    <div className="mx-auto max-w-5xl rounded-3xl border-4 border-black bg-[#7c5cff] p-5 sm:p-8 lg:p-10 shadow-[8px_8px_0_0_#000] text-white">
      <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
        <div className="overflow-hidden rounded-2xl border-2 border-black bg-white shadow-[6px_6px_0_0_#000]">
          <img
            src={`${GAMING_PHOTO}?auto=format&fit=crop&q=75&w=900&h=900`}
            srcSet={`${GAMING_PHOTO}?auto=format&fit=crop&q=75&w=600&h=600 600w, ${GAMING_PHOTO}?auto=format&fit=crop&q=75&w=900&h=900 900w`}
            sizes="(max-width: 1024px) 100vw, 480px"
            width={900}
            height={900}
            alt="Junger Mann spielt abends am Gaming-PC im lila Licht"
            className="aspect-square w-full object-cover"
            loading="lazy"
          />
        </div>
        <p className="-mt-6 text-[11px] text-white/80 lg:col-start-1 lg:row-start-2">
          Foto:{" "}
          <a href="https://unsplash.com/@elladon?utm_source=foquz&utm_medium=referral" target="_blank" rel="noopener noreferrer" className="underline">ELLA DON</a> /{" "}
          <a href="https://unsplash.com/?utm_source=foquz&utm_medium=referral" target="_blank" rel="noopener noreferrer" className="underline">Unsplash</a>
        </p>
        <div>
          <span className="inline-block rounded-full border-2 border-black bg-[#ffd618] px-4 py-1 text-sm font-black text-black shadow-[3px_3px_0_0_#000]">
            FÜR DEN GAMING-ABEND
          </span>
          <h2 className="mt-3 font-barlow font-extrabold text-3xl md:text-5xl leading-none">
            ZWISCHEN ZWEI RUNDEN:
            <br />
            EINMAL RIECHEN.
          </h2>
          <p className="mt-4 text-sm md:text-base font-semibold leading-relaxed text-white/90">
            Deckel ab, kurz an die Nase, wieder zu. Die Dose liegt neben der Maus und passt in jede Hosentasche. Ohne Koffein, ohne Zucker,
            nichts zum Trinken – auch spät am Abend.
          </p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 text-sm md:text-base font-bold">
            {["In der Ladepause", "In der Warteschlange", "Nach einer verlorenen Runde", "Beim Streamen"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-black bg-[#ffd618] text-black">
                  <Check className="h-4 w-4" />
                </span>
                {t}
              </li>
            ))}
          </ul>
          <p className="mt-5 text-xs font-semibold text-white/80">Ohne Nikotin. Ohne Koffein. Kein Getränk, kein Pulver.</p>
        </div>
      </div>
    </div>
  </section>
);

/** Geschenk-Hinweis, nur in Phase 1 (bis Weihnachten). */
const GiftSection = ({ text, bullets }: { text: string; bullets: string[] }) => (
  <section className="container mx-auto px-4 sm:px-6 pt-12 md:pt-16">
    <div className="mx-auto max-w-3xl rounded-2xl border-2 border-black bg-white p-5 md:p-6 text-center shadow-[6px_6px_0_0_#000]">
      <Gift className="mx-auto h-8 w-8" aria-hidden="true" />
      <h2 className="mt-2 font-barlow font-extrabold text-2xl md:text-3xl leading-tight">EINE BEHALTEN, DEN REST VERSCHENKEN</h2>
      <p className="mt-2 text-sm md:text-base font-semibold text-foreground/80">{text}</p>
      <ul className="mt-3 flex flex-wrap justify-center gap-2">
        {bullets.map((b) => (
          <li key={b} className="rounded-full border-2 border-black bg-[#ffd618] px-3 py-1 text-sm font-bold">
            {b}
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export const XMAS_PRODUCT: CampaignProductContent = {
  page: "xmas",
  heroImage: { url: "/images/campaign/xmas-hero.webp", alt: "Xmas-Box mit 8 Dosen: 4× Blueberry Flow und 4× Watermelon Flex", xmasOnly: true },
  gallery: PRODUCT_PAGE_IMAGES,
  metaTitle: "FOQUZ Xmas-Box – Blueberry Flow + Watermelon Flex",
  metaDescription: "Blueberry Flow und Watermelon Flex je zur Hälfte – als Xmas-Box oder Wichtel-Vorrat. Ohne Nikotin. Ohne Koffein.",
  subline: (
    <>
      Zwei Sorten, je zur Hälfte.
      <br />
      Fruchtige Blaubeere und saftige Melone, mit kühler Frische.
    </>
  ),
  xmasSection: <GiftSection text="In der Xmas-Box stecken 8 Dosen. Eine bleibt bei dir, der Rest geht als kleines Geschenk weiter." bullets={["Wichteln", "Kollegen", "Freunde"]} />,
};

export const JANUAR_PRODUCT: CampaignProductContent = {
  page: "januar",
  heroImage: { url: januarVorratsBox.url, alt: "Vorrats-Box mit 8 Dosen: 4× Blueberry Flow und 4× Watermelon Flex" },
  forcedPhase: "clearance",
  tierNames: { box: "Vorrats-Box", vorrat: "Vorrats-Box XL" },
  gallery: PRODUCT_PAGE_IMAGES,
  metaTitle: "FOQUZ Vorrats-Boxen – Blueberry Flow + Watermelon Flex",
  metaDescription: "Blueberry Flow und Watermelon Flex je zur Hälfte – als 4er-Box, Vorrats-Box oder Vorrats-Box XL. Ohne Nikotin. Ohne Koffein.",
  subline: (
    <>
      Zwei Sorten, je zur Hälfte.
      <br />
      Fruchtige Blaubeere und saftige Melone, mit kühler Frische.
    </>
  ),
};

export const GAMING_PRODUCT: CampaignProductContent = {
  page: "gaming",
  heroImage: { url: "/images/campaign/gaming-hero.webp", alt: "Gamer am PC, davor die Dosen Blueberry Flow und Watermelon Flex" },
  gallery: PRODUCT_PAGE_IMAGES_BLUEBERRY_FIRST,
  metaTitle: "FOQUZ für den Gaming-Abend – Blueberry Flow + Watermelon Flex",
  metaDescription: "Die Riechdose für zwischen zwei Runden: Blueberry Flow und Watermelon Flex je zur Hälfte. Ohne Nikotin. Ohne Koffein.",
  subline: (
    <>
      Zwischen zwei Runden: einmal riechen.
      <br />
      Ohne Koffein, ohne Zucker, nichts zum Trinken.
    </>
  ),
  topSection: <GamingSection />,
  leadFlavor: "blueberry",
  xmasSection: <GiftSection text="8 Dosen in der Xmas-Box: eine für deinen Schreibtisch, der Rest für deine Gaming-Runde." bullets={["Wichteln", "Squad", "Kollegen"]} />,
};
