import { Car, Dumbbell, Gamepad2, Hourglass, Laptop, Mic, Moon, RotateCcw, SquareParking, TrainFront, Users, Backpack, Coffee, Headphones, Sparkles, Zap } from "lucide-react";
import type { OfferPageContent } from "./OfferPage";

/** Echtes FOQUZ-Lifestylefoto (Watermelon Flex), liegt im Shopify-CDN von FOQUZ. */
const LIFESTYLE_WATERMELON = "https://cdn.shopify.com/s/files/1/1012/7609/0710/files/watermelon-lifestyle.png?v=1790243453";

const HeroPhoto = () => (
  <img
    src={`${LIFESTYLE_WATERMELON}&width=750`}
    srcSet={`${LIFESTYLE_WATERMELON}&width=480 480w, ${LIFESTYLE_WATERMELON}&width=750 750w, ${LIFESTYLE_WATERMELON}&width=1080 1080w`}
    sizes="(max-width: 480px) 100vw, 448px"
    width={750}
    height={750}
    alt="Mann hält die geöffnete Dose Watermelon Flex unter die Nase"
    fetchPriority="high"
    decoding="async"
    className="comic-card w-full bg-white"
  />
);

/** Echtes FOQUZ-Lifestylefoto (Blueberry Flow), liegt im Projekt unter public/. */
const HeroPhotoBlueberry = () => (
  <img
    src="/images/product-pages/blueberry-lifestyle.webp"
    width={1200}
    height={1200}
    alt="Mann hält die geöffnete Dose Blueberry Flow unter die Nase"
    fetchPriority="high"
    decoding="async"
    className="comic-card w-full bg-white"
  />
);

const ENERGY_FOOTNOTE =
  "*Vergleich mit einem zucker- und koffeinhaltigen Energy Drink in einer 500-ml-Dose mit nicht wiederverschließbarem Aufreißverschluss.";

const men = "Mann zwischen 25 und 44, hält die geöffnete Dose (Blueberry Flow oder Watermelon Flex) kurz unter die Nase";

export const XMAS_CONTENT: OfferPageContent = {
  page: "xmas",
  path: "/xmas",
  metaTitle: "FOQUZ Xmas-Box – Blueberry Flow + Watermelon Flex",
  headline: "Die Riechdose: Dose auf, kurz riechen, frischer Moment.",
  subline: "Kräuter, Menthol und Fruchtduft in einer Dose für die Hosentasche.",
  intro:
    "FOQUZ ist eine kleine, wiederverschließbare Dose. Du hältst sie kurz offen unter die Nase, riechst einmal und schraubst sie wieder zu. Nichts zum Trinken, nichts zum Schlucken.",
  hero: <HeroPhoto />,
  occasionsTitle: "Wann du sie aufmachst",
  occasions: [
    { title: "Schreibtisch am Nachmittag", placeholder: { name: "xmas-anlass-schreibtisch", motif: `${men}; Büro-Schreibtisch am Nachmittag, Laptop` }, graphic: { icons: [Laptop, Coffee, Zap], tone: "blueberry", can: "watermelon" } },
    { title: "Gaming-Abend", placeholder: { name: "xmas-anlass-gaming", motif: `${men}; abends am Gaming-Setup, Headset um den Hals` }, graphic: { icons: [Gamepad2, Headphones, Sparkles], tone: "watermelon", can: "blueberry" } },
    { title: "Gym", placeholder: { name: "xmas-anlass-gym", motif: `${men}; Pause im Fitnessstudio zwischen zwei Sätzen` }, graphic: { icons: [Dumbbell, Zap], tone: "blueberry", can: "watermelon" } },
    { title: "Pause auf langer Fahrt", placeholder: { name: "xmas-anlass-autofahrt", motif: `${men}; steht am Rastplatz neben dem geparkten Auto (nicht am Steuer)` }, graphic: { icons: [SquareParking, Car], tone: "watermelon", can: "blueberry" } },
    { title: "Unterwegs", placeholder: { name: "xmas-anlass-unterwegs", motif: `${men}; im Zug oder an der Haltestelle, Jacke, Rucksack` }, graphic: { icons: [TrainFront, Backpack], tone: "blueberry", can: "watermelon" } },
  ],
  comparison: {
    title: "Riechdose oder Energy Drink?",
    columns: ["FOQUZ", "Energy Drink*"],
    rows: [
      { label: "Ohne Koffein", values: [true, false] },
      { label: "Ohne Zucker", values: [true, false] },
      { label: "Nichts zum Trinken", values: [true, false] },
      { label: "Wiederverschließbar", values: [true, false] },
      { label: "Hält mehrere Wochen", values: ["bis zu 4 Wochen", false] },
      { label: "Passt in die Hosentasche", values: [true, false] },
    ],
    footnote: ENERGY_FOOTNOTE,
  },
  gift: {
    title: "Eine behalten, den Rest verschenken",
    text: "In der Xmas-Box stecken 8 Dosen. Eine bleibt bei dir, der Rest geht als kleines Geschenk weiter.",
    bullets: ["Wichteln", "Kollegen", "Freunde"],
  },
};

export const GAMING_CONTENT: OfferPageContent = {
  page: "gaming",
  path: "/gaming",
  metaTitle: "FOQUZ für den Gaming-Abend – Blueberry Flow + Watermelon Flex",
  headline: "Zwischen zwei Runden: einmal riechen.",
  subline: "Ohne Koffein, ohne Zucker, nichts zum Trinken.",
  intro:
    "FOQUZ ist eine kleine Riechdose mit Kräutern, Menthol und Fruchtduft. Deckel ab, kurz an die Nase, wieder zu. Liegt neben der Maus und passt in jede Hosentasche.",
  hero: <HeroPhotoBlueberry />,
  occasionsTitle: "Wann du sie aufmachst",
  occasions: [
    { title: "Ladepause", placeholder: { name: "gaming-anlass-ladepause", motif: `${men}; Ladebildschirm im Hintergrund` }, graphic: { icons: [Hourglass, Gamepad2], tone: "blueberry", can: "watermelon" } },
    { title: "Warteschlange", placeholder: { name: "gaming-anlass-warteschlange", motif: `${men}; wartet auf das nächste Match, Controller in der anderen Hand` }, graphic: { icons: [Users, Hourglass], tone: "watermelon", can: "blueberry" } },
    { title: "Nach einer verlorenen Runde", placeholder: { name: "gaming-anlass-verloren", motif: `${men}; lehnt sich nach der Runde zurück, Headset auf` }, graphic: { icons: [RotateCcw, Gamepad2], tone: "blueberry", can: "watermelon" } },
    { title: "Spät am Abend", placeholder: { name: "gaming-anlass-spaet", motif: `${men}; spät abends, gedimmtes Licht, letzte Runde` }, graphic: { icons: [Moon, Sparkles], tone: "watermelon", can: "blueberry" } },
    { title: "Stream", placeholder: { name: "gaming-anlass-stream", motif: `${men}; Streaming-Setup mit Mikrofon und Kamera` }, graphic: { icons: [Mic, Headphones], tone: "blueberry", can: "watermelon" } },
  ],
  comparison: {
    title: "Riechdose, Energy Drink oder Pulver?",
    intro: "Gerade spät am Abend macht es einen Unterschied, ob Koffein im Spiel ist.",
    columns: ["FOQUZ", "Energy Drink*", "Getränke­pulver**"],
    rows: [
      { label: "Kein Koffein am späten Abend", values: [true, false, false] },
      { label: "Ohne Zucker", values: [true, false, "je nach Sorte"] },
      { label: "Nichts zu trinken oder anzurühren", values: [true, false, false] },
      { label: "Wiederverschließbar", values: [true, false, true] },
      { label: "Passt in die Hosentasche", values: [true, false, false] },
    ],
    footnote: `${ENERGY_FOOTNOTE} **Vergleich mit einem koffeinhaltigen Getränkepulver zum Anrühren.`,
  },
  gift: {
    title: "Für den Gamer, der schon alles hat",
    text: "8 Dosen in der Xmas-Box: eine für deinen Schreibtisch, der Rest für deine Gaming-Runde.",
    bullets: ["Wichteln", "Squad", "Kollegen"],
  },
};
