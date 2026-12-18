/**
 * Zentrale Konfiguration der Abverkaufskampagne Dezember 2026 / Januar 2027
 * (Blueberry Flow + Watermelon Flex).
 *
 * ALLE vier Kampagnenseiten (/xmas, /gaming, /magazin/15-uhr-tief, /magazin/thailand)
 * lesen Preise, Produkte, Phase, Fristen, Bestand und die abschaltbaren Zeilen nur von hier.
 * Eine Preis- oder Textänderung betrifft damit genau diese Datei.
 *
 * Offene Angaben stehen als `null` drin. Solange ein Wert `null` ist, zeigt die Seite
 * nichts Erfundenes an, sondern blendet das Element aus (Bestand, Weihnachtsextra)
 * bzw. sperrt den Kaufbutton (fehlendes Bundle-Produkt).
 */

export type CampaignPhase = "xmas" | "clearance";
export type TierKey = "four" | "duo" | "box" | "vorrat";

export interface CampaignTier {
  key: TierKey;
  /** Kurzname für die Auswertung, z. B. `xmas_box`, `gaming_duo`. */
  slug: string;
  /** Warenkorb-ID im Shop (bleibt fest, auch wenn sich der Name je Phase ändert). */
  cartId: string;
  name: Record<CampaignPhase, string>;
  blueberry: number;
  watermelon: number;
  /** Bundle-Preis in EUR inkl. MwSt. */
  price: number;
  /** Summe der Einzelpreise (Dosen × Einzeldosenpreis) – wird als „einzeln“ durchgestrichen. */
  compareAt: number;
  freeShipping: boolean;
  /**
   * Numerische Shopify-Varianten-ID des Bundle-Produkts.
   * `null` = Produkt existiert noch nicht → Kaufbutton gesperrt.
   */
  variantId: string | null;
  /**
   * `true`, wenn das Bundle wie die bestehenden Bundles über die Shopify-Bundles-App läuft
   * und deshalb nur über den Onlineshop (Cart-Permalink) bestellbar ist.
   * `false`, wenn es ein einfaches Produkt im Lovable-Verkaufskanal ist.
   */
  onlineStoreOnly: boolean;
  /** Produktbild für Offer-Box und Warenkorb. */
  image: string;
}

/** Einzeldosenpreis im Shop – Grundlage der Streichpreise. */
export const SINGLE_CAN_PRICE = 7.49;

export const CAMPAIGN = {
  /**
   * Phase: "auto" schaltet nach Datum um (siehe Fristen unten).
   * "xmas" oder "clearance" erzwingt eine Phase.
   */
  phase: "auto" as "auto" | CampaignPhase,

  /** Ab diesem Zeitpunkt gilt Phase 2 (Lagerräumung). */
  clearanceStart: "2026-12-27T00:00:00+01:00",
  /** Letzter Bestelltag für die Lieferung vor Heiligabend (Ende des Tages). */
  christmasCutoff: "2026-12-19T23:59:59+01:00",

  texts: {
    deliveryBeforeChristmas: "Bestellen bis Samstag, 19.12., für die Lieferung vor Heiligabend.",
    deliveryAfterChristmas: "Lieferung nach Weihnachten.",
    clearance: "Nur solange der Vorrat reicht.",
  },

  /**
   * Weihnachtsextra in Phase 1, z. B. "Gratis-Sticker zu jeder Box".
   * OFFEN: Angabe von FOQUZ fehlt noch → null = wird nicht angezeigt.
   */
  xmasExtra: null as string | null,

  /**
   * Restbestand je Sorte in Phase 2. Nur echte Zahlen von FOQUZ eintragen.
   * OFFEN: null = Bestandsanzeige entfällt.
   */
  stock: {
    blueberry: null as number | null,
    watermelon: null as number | null,
  },

  /** Zeile „Erst in 30 Tagen zahlen …“. Nur einschalten, wenn FOQUZ die Zahlart bestätigt hat. */
  showPayLater: false,
  payLaterText: "Erst in 30 Tagen zahlen mit Klarna oder PayPal",

  /** Erweiterte Garantie ist angefragt, aber nicht freigegeben. */
  showExtendedGuarantee: false,
  guaranteeText: "4 Wochen Duftgarantie: Geld zurück, auch bei geöffneter Dose",
  extendedGuaranteeText: "Gefällt dir der Duft nicht, Geld zurück",
  guaranteeUrl: "/garantie",

  /**
   * Veröffentlichung je Seite. `false` = Entwurf: Seite nur mit `?vorschau=1` sichtbar,
   * sonst Weiterleitung auf die Startseite. Erst nach Kais Freigabe auf `true` setzen.
   */
  published: {
    xmas: true,
    januar: true,
    gaming: true,
    listicle15Uhr: true,
    thailand: true,
  },

  tiers: [
    {
      key: "four",
      slug: "4er",
      cartId: "kampagne-4er-box",
      name: { xmas: "4er-Box", clearance: "4er-Box" },
      blueberry: 2,
      watermelon: 2,
      price: 20.9,
      compareAt: 29.96,
      freeShipping: false,
      variantId: "57355055399254", // Shopify-Produkt 11594800333142
      onlineStoreOnly: false,
      image: "/images/product-pages/product-new-watermelon.webp",
    },
    {
      key: "duo",
      slug: "duo",
      cartId: "kampagne-probier-duo",
      name: { xmas: "Probier-Duo", clearance: "Probier-Duo" },
      blueberry: 1,
      watermelon: 1,
      price: 10.9,
      compareAt: 14.98,
      freeShipping: false,
      variantId: "57096469643606", // Shopify-Produkt 11544672272726 (nicht gelistet)
      onlineStoreOnly: true,
      image: "/images/product-pages/product-new-watermelon.webp",
    },
    {
      key: "box",
      slug: "box",
      cartId: "kampagne-xmas-box",
      name: { xmas: "Xmas-Box", clearance: "Vorrats-Box" },
      blueberry: 4,
      watermelon: 4,
      price: 39.9,
      compareAt: 59.92,
      freeShipping: true,
      variantId: "57096473346390", // Shopify-Produkt 11544673911126 (nicht gelistet)
      onlineStoreOnly: true,
      image: "/images/product-pages/product-new-watermelon.webp",
    },
    {
      key: "vorrat",
      slug: "vorrat",
      cartId: "kampagne-wichtel-vorrat",
      name: { xmas: "Wichtel-Vorrat", clearance: "Wichtel-Vorrat" },
      blueberry: 6,
      watermelon: 6,
      price: 58.9,
      compareAt: 89.88,
      freeShipping: true,
      variantId: "57096476819798", // Shopify-Produkt 11544674238806 (nicht gelistet)
      onlineStoreOnly: true,
      image: "/images/product-pages/product-new-watermelon.webp",
    },
  ] as CampaignTier[],

  /** Vorausgewählte Stufe. */
  defaultTier: "box" as TierKey,
};

/** Das alte Probier-Duo bleibt nur für gespeicherte Warenkörbe konfiguriert. */
export const VISIBLE_CAMPAIGN_TIERS = CAMPAIGN.tiers.filter((t) => t.key !== "duo");
export const tierCans = (t: CampaignTier) => t.blueberry + t.watermelon;
export const tierPerCan = (t: CampaignTier) => Math.round((t.price / tierCans(t)) * 100) / 100;
export const tierByKey = (key: TierKey) => CAMPAIGN.tiers.find((t) => t.key === key)!;
export const tierByCartId = (id: string) => CAMPAIGN.tiers.find((t) => t.cartId === id);
export const isCampaignCartId = (id: string) => Boolean(tierByCartId(id));
export const tierIsOrderable = (t: CampaignTier) => Boolean(t.variantId);

/** Shopify-GIDs der angelegten Bundles, Schlüssel = Warenkorb-ID. */
export const CAMPAIGN_VARIANT_GIDS: Record<string, string> = Object.fromEntries(
  CAMPAIGN.tiers.filter((t) => t.variantId).map((t) => [t.cartId, `gid://shopify/ProductVariant/${t.variantId}`]),
);
/** GIDs, die nur über den Onlineshop (Cart-Permalink) bestellbar sind. */
export const CAMPAIGN_ONLINE_STORE_GIDS: string[] = CAMPAIGN.tiers
  .filter((t) => t.variantId && t.onlineStoreOnly)
  .map((t) => `gid://shopify/ProductVariant/${t.variantId}`);

export const euro = (v: number) => `${v.toFixed(2).replace(".", ",")} €`;

/** Zusatzzeile der sichtbaren Kampagnenoptionen; keine lokal berechneten Rabatte. */
export const tierOfferSubline = (t: CampaignTier) => {
  if (t.key === "four") return `${euro(tierPerCan(t))} pro Dose`;
  if (t.key === "box") return `${euro(tierPerCan(t))} pro Dose · 2 € günstiger als zwei 4er-Boxen · versandkostenfrei`;
  return `${euro(tierPerCan(t))} / Dose · ${t.freeShipping ? "versandkostenfrei" : "zzgl. Versand"}`;
};
