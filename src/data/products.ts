import productWatermelon from "@/assets/product-watermelon-new.webp";
import productThai from "@/assets/product-thai-new.webp";
import productLemon from "@/assets/product-lemon-new.webp";
import productPeachVideoPoster from "@/assets/product-peach-video-poster.webp";
import productThaiVideoPoster from "@/assets/product-thai-video-poster.webp";
import productLemonVideoPoster from "@/assets/product-lemon-video-poster.jpg";
import lemonBreezyProductVideo from "@/assets/lemon-breezy-product.mp4.asset.json";
import productBlueberryVideoPoster from "@/assets/product-blueberry-video-poster.webp";
import productWatermelonVideoPoster from "@/assets/product-watermelon-video-poster.webp";
import blueberryFlowProductVideo from "@/assets/blueberry-flow-product.mp4.asset.json";
import watermelonFlexProductVideo from "@/assets/watermelon-flex-product.mp4.asset.json";
import peachPartyProductVideo from "@/assets/peach-party-product.mp4.asset.json";
import thaiStyleProductVideo from "@/assets/thai-style-product.mp4.asset.json";
import fruitPunchImage from "@/assets/bundles/fruit-punch.jpg.asset.json";
import freshFlashImage from "@/assets/bundles/fresh-flash.png.asset.json";
import familyFirstImage from "@/assets/bundles/family-first.webp.asset.json";

export interface Product {
  name: string;
  handle: string;
  price: string;
  numericPrice: number;
  originalPrice?: string;
  desc: string;
  longDesc?: { heading: string; paragraphs: string[] };
  image: string;
  video?: string;
  videoPoster?: string;
  color: string;
  ingredients: string[];
  isBundle?: boolean;
  /** Kauf erst nach Shopify-Abgleich (Komponenten/IDs/Preis/Zugaben/Versand) freigegeben – kein Kauf, kein JSON-LD-Angebot. Standard: true. */
  checkoutReady?: boolean;
}

export const products: Product[] = [
  {
    name: "PEACH PARTY",
    handle: "peach-party",
    price: "€7,49",
    numericPrice: 7.49,
    desc: "Auch Mario wollte nur Peach.\nFruchtige Frische, einfach durchgespielt.",
    longDesc: {
      heading: "Was ist Peach Party?",
      paragraphs: [
        "Peach Party ist deine Frische-Dose für die Nase.",
        "Einfach Dose öffnen, kurz daran riechen und tief durchatmen. Der intensive Duft aus Menthol, Kräutern und fruchtigem Pfirsich sorgt für einen angenehm frischen Moment – egal ob beim Arbeiten, Lernen, Zocken, Sport oder unterwegs.",
        "Kein Energy Drink. Kein Kaffee. Kein Nikotin.",
        "Einfach kurz durchatmen und weiter geht's.",
      ],
    },
    image: productWatermelon,
    video: peachPartyProductVideo.url,
    videoPoster: productPeachVideoPoster,
    color: "#e88a3a",
    ingredients: ["Zitronengras", "Gewürznelke", "Weißdorn", "Süßholz", "Knöterichwurzel", "Osmanthusblüte", "Jasminblüte", "Menthol", "Pfirsicharoma"],
  },
  {
    name: "THAI STYLE",
    handle: "thai-style",
    price: "€7,49",
    numericPrice: 7.49,
    desc: "Thailand für die Tasche.\nAbheben ohne Flugticket.",
    longDesc: {
      heading: "Was ist Thai Style?",
      paragraphs: [
        "Thai Style ist der intensivste FOQUZ-Flavour.",
        "Der klassische Mix aus Menthol und aromatischen Kräutern sorgt für einen besonders kräftigen Frischemoment.",
        "Inspiriert vom typischen Kräuterduft, den Millionen Menschen aus Thailand kennen.",
      ],
    },
    image: productThai,
    video: thaiStyleProductVideo.url,
    videoPoster: productThaiVideoPoster,
    color: "#85c8b5",
    ingredients: ["Menthol", "Borneol", "Kampferaroma"],
  },
  {
    name: "LEMON BREEZY",
    handle: "lemon-breezy",
    price: "€7,49",
    numericPrice: 7.49,
    desc: "Nimm's Easy, bleib Breezy.\nHol dir einen Tag unter Zitronenbäumen.",
    longDesc: {
      heading: "Was ist Lemon Breezy?",
      paragraphs: [
        "Lemon Breezy verbindet den klassischen FOQUZ-Frischemoment mit einer angenehm fruchtigen Zitronennote.",
        "Dose öffnen, kurz daran riechen und tief durchatmen. Ideal für Schule, Uni, Büro, Gaming, Autofahrten oder einfach zwischendurch.",
        "Ein kleines Ritual. Große Frische.",
      ],
    },
    image: productLemon,
    video: lemonBreezyProductVideo.url,
    videoPoster: productLemonVideoPoster,
    color: "#ffd618",
    ingredients: ["Zitronengras", "Gewürznelke", "Weißdorn", "Süßholz", "Knöterichwurzel", "Osmanthusblüte", "Jasminblüte", "Menthol", "Zitronenaroma"],
  },
];

/** Neue Sorten – erscheinen im Karussell und haben eigene Produktseiten, sind aber nicht Teil des 3er-Bundles. */
export const newFlavorProducts: Product[] = [
  {
    name: "WATERMELON FLEX",
    handle: "watermelon-flex",
    price: "€7,49",
    numericPrice: 7.49,
    desc: "Melon Flex. Just Relax.\nSaftige Melone trifft auf kühle Frische.",
    longDesc: {
      heading: "Was ist Watermelon Flex?",
      paragraphs: [
        "Watermelon Flex verbindet den klassischen FOQUZ-Frischemoment mit einer saftigen Wassermelonennote.",
        "Dose öffnen, kurz daran riechen und tief durchatmen. Ideal für Schule, Uni, Büro, Gaming, Autofahrten oder einfach zwischendurch.",
        "Kein Energy Drink. Kein Kaffee. Kein Nikotin.",
      ],
    },
    image: "/images/product-pages/product-new-watermelon.webp",
    video: watermelonFlexProductVideo.url,
    videoPoster: productWatermelonVideoPoster,
    color: "#e5566b",
    ingredients: ["Zitronengras", "Gewürznelke", "Weißdorn", "Süßholz", "Knöterichwurzel", "Osmanthusblüte", "Jasminblüte", "Menthol", "Wassermelonenaroma"],
  },
  {
    name: "BLUEBERRY FLOW",
    handle: "blueberry-flow",
    price: "€7,49",
    numericPrice: 7.49,
    desc: "Feel the Flow. Bleib im Glow.\nFruchtige Blaubeere, frischer Kopf.",
    longDesc: {
      heading: "Was ist Blueberry Flow?",
      paragraphs: [
        "Blueberry Flow verbindet den klassischen FOQUZ-Frischemoment mit einer fruchtigen Blaubeernote.",
        "Dose öffnen, kurz daran riechen und tief durchatmen. Ideal für Schule, Uni, Büro, Gaming, Autofahrten oder einfach zwischendurch.",
        "Kein Energy Drink. Kein Kaffee. Kein Nikotin.",
      ],
    },
    image: "/images/product-pages/product-new-blueberry.webp",
    video: blueberryFlowProductVideo.url,
    videoPoster: productBlueberryVideoPoster,
    color: "#7b6cc0",
    ingredients: ["Zitronengras", "Gewürznelke", "Weißdorn", "Süßholz", "Knöterichwurzel", "Osmanthusblüte", "Jasminblüte", "Menthol", "Blaubeeraroma"],
  },
];

/** Alle Einzelsorten (Karussell, Sortenauswahl, Warenkorb). */
export const flavorProducts: Product[] = [...products, ...newFlavorProducts];

/**
 * Feste Bundles 3/4/8 sind bestellbar. Jedes einzelne Bundle wird zusätzlich live gegen den
 * Onlineshop geprüft (`bundleOnline.ts`: Titel, Variante, Preis, Vergleichspreis, Bestand) und
 * bleibt "bald bestellbar", solange diese Daten nicht passen.
 */
export const BUNDLE_CHECKOUT_READY = true;
/** Kein Auffüllen freier Sets aus Einzeldosen mehr – Bundles sind feste Shopify-Produkte. */
export const SET_FILL_ENABLED = false;

/** Finale Bundle-Preise in EUR (vom Nutzer freigegeben). */
export const BUNDLE_PRICES: Record<number, number> = { 3: 21.9, 4: 27.9, 5: 34.9, 8: 49.9, 10: 59.9 };
/** Vergleichspreis: gleiche Dosenzahl als Einzeldosen à 7,49 €. */
export const BUNDLE_COMPARE_AT: Record<number, string> = { 3: "€22,47", 4: "€29,96", 5: "€37,45", 8: "€59,92", 10: "€74,90" };
/** Gerundeter Dosenpreis im Bundle. */
export const BUNDLE_PER_DOSE: Record<number, string> = { 3: "7,30", 4: "6,98", 5: "6,98", 8: "6,24", 10: "5,99" };

export interface FixedBundle {
  size: number;
  handle: string;
  name: string;
  image: string;
  price?: number;
  checkoutReady?: boolean;
  /** Exakter Inhalt je Sorte. */
  mix: Record<string, number>;
}

const bundleMix = (names: string[], each: number) => Object.fromEntries(names.map((n) => [n, each]));
const FOUR = ["PEACH PARTY", "LEMON BREEZY", "WATERMELON FLEX", "BLUEBERRY FLOW"];

export const FIXED_BUNDLES: FixedBundle[] = [
  { size: 3, handle: "fruit-punch", name: "FRUIT PUNCH", image: fruitPunchImage.url, mix: bundleMix(["WATERMELON FLEX", "PEACH PARTY", "LEMON BREEZY"], 1) },
  { size: 4, handle: "fresh-flash", name: "FRESH FLASH", image: freshFlashImage.url, mix: bundleMix(FOUR, 1) },
  { size: 8, handle: "family-first", name: "FAMILY FIRST", image: familyFirstImage.url, mix: bundleMix(FOUR, 2) },
];

/** Separate cart IDs preserve earlier saved carts and the stockout collection. */
export const CLASSIC_BUNDLES: FixedBundle[] = [
  { size: 3, handle: "classic-starter", name: "3ER STARTER BUNDLE", image: "/images/product-pages/foquz_produkt_bundle_3er.webp", mix: bundleMix(["PEACH PARTY", "THAI STYLE", "LEMON BREEZY"], 1) },
  { size: 5, handle: "classic-squad", name: "5ER SQUAD BUNDLE", image: "/images/product-pages/foquz_produkt_bundle_5er_text.webp", mix: bundleMix([...FOUR, "THAI STYLE"], 1) },
  { size: 10, handle: "classic-vorrat", name: "10ER VORRATS-BUNDLE", image: "/images/product-pages/foquz_produkt_bundle_10er_text.webp", mix: bundleMix([...FOUR, "THAI STYLE"], 2) },
];
export const ACTIVE_BUNDLES: FixedBundle[] = [
  { size: 2, handle: "double-punch", name: "DOUBLE PUNCH", image: "/images/bundles/double-punch.webp", price: 9.9, checkoutReady: false, mix: bundleMix(["WATERMELON FLEX", "BLUEBERRY FLOW"], 1) },
  { size: 6, handle: "six-pack-splash", name: "SIX PACK SPLASH", image: "/images/bundles/six-pack-splash.webp", price: 27.9, checkoutReady: false, mix: bundleMix(["WATERMELON FLEX", "BLUEBERRY FLOW"], 3) },
  { size: 8, handle: "melonberry-fruit-bash", name: "MELONBERRY FRUIT BASH", image: "/images/bundles/melonberry-fruit-bash.webp", price: 34.9, checkoutReady: false, mix: bundleMix(["WATERMELON FLEX", "BLUEBERRY FLOW"], 4) },
];
export const ALL_FIXED_BUNDLES = [...FIXED_BUNDLES, ...CLASSIC_BUNDLES, ...ACTIVE_BUNDLES];
export const bundlePrice = (b: FixedBundle) => b.price ?? BUNDLE_PRICES[b.size];
export const bundleCompareAt = (b: FixedBundle) => `€${(b.size * 7.49).toFixed(2).replace(".", ",")}`;
export const bundlePerDose = (b: FixedBundle) => (bundlePrice(b) / b.size).toFixed(2).replace(".", ",");
export const bundleShipping = (b: FixedBundle) => bundlePrice(b) >= 30 ? "Versandkostenfrei innerhalb Deutschlands" : "Zzgl. Versandkosten";

const titleCase = (f: string) => f.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
/** Sachliche Inhaltsangabe, z. B. "8 Dosen: je 2× Peach Party, Lemon Breezy, …". */
export const bundleContentsText = (b: FixedBundle) => {
  const entries = Object.entries(b.mix);
  const same = entries.every(([, q]) => q === entries[0][1]);
  return same
    ? `${b.size} Dosen: je ${entries[0][1]}× ${entries.map(([f]) => titleCase(f)).join(", ")}`
    : `${b.size} Dosen: ${entries.map(([f, q]) => `${q}× ${titleCase(f)}`).join(", ")}`;
};

const toProduct = (b: FixedBundle): Product => ({
  name: b.name,
  handle: b.handle,
  price: `€${bundlePrice(b).toFixed(2).replace(".", ",")}`,
  numericPrice: bundlePrice(b),
  originalPrice: bundleCompareAt(b),
  checkoutReady: b.checkoutReady ?? BUNDLE_CHECKOUT_READY,
  desc: `${bundleContentsText(b)}. Inklusive Sticker & Nasen-Stripes.`,
  image: b.image,
  color: "#85c8b5",
  isBundle: true,
  ingredients: Object.entries(b.mix).map(([f, q]) => `${q}× ${f}`),
});

export const [fruitPunchProduct, freshFlashProduct, familyFirstProduct] = FIXED_BUNDLES.map(toProduct);
export const bundleProducts: Product[] = ACTIVE_BUNDLES.map(toProduct);
export const bundleBySize = (size: number) => ACTIVE_BUNDLES.find((b) => b.size === size);

export const allProducts: Product[] = [...flavorProducts, ...bundleProducts, ...FIXED_BUNDLES.map(toProduct), ...CLASSIC_BUNDLES.map(toProduct)];
