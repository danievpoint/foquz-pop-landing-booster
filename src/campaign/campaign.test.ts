import { beforeEach, describe, expect, it } from "vitest";
import { CAMPAIGN, CAMPAIGN_VARIANT_GIDS, SINGLE_CAN_PRICE, VISIBLE_CAMPAIGN_TIERS, tierByKey, tierCans, tierOfferSubline, tierPerCan } from "./config";
import { resolvePhase } from "./phase";
import { __resetCampaignAttribution, campaignOrderAttributes, campaignUtmParams, captureCampaignLanding, setCampaignTier } from "./attribution";
import { buildOnlineStoreCartPermalink } from "@/lib/shopify";

describe("Kampagnen-Konfiguration", () => {
  it("Streichpreis = Dosen × Einzeldosenpreis (echte Vergleichspreise)", () => {
    for (const t of CAMPAIGN.tiers) {
      expect(t.compareAt).toBeCloseTo(tierCans(t) * SINGLE_CAN_PRICE, 2);
      expect(t.price).toBeLessThan(t.compareAt);
    }
  });

  it("jede Stufe enthält beide Sorten je zur Hälfte", () => {
    for (const t of CAMPAIGN.tiers) expect(t.blueberry).toBe(t.watermelon);
  });

  it("Preis je Dose wie im Briefing", () => {
    expect(CAMPAIGN.tiers.map(tierPerCan)).toEqual([5.23, 5.45, 4.99, 4.91]);
  });

  it("4er-Box hat Inhalt, Preis, Versand und Shopify-Variante wie freigegeben", () => {
    const four = tierByKey("four");
    expect(four).toMatchObject({ blueberry: 2, watermelon: 2, price: 20.9, compareAt: 29.96, freeShipping: false, variantId: "57355055399254", onlineStoreOnly: false });
    expect(tierOfferSubline(four)).toBe("5,23 € pro Dose");
    expect(CAMPAIGN_VARIANT_GIDS[four.cartId]).toBe("gid://shopify/ProductVariant/57355055399254");
  });

  it("gemeinsame Auswahl zeigt genau 4er, Xmas und Vorrat ohne Probier-Duo", () => {
    expect(VISIBLE_CAMPAIGN_TIERS.map((t) => t.key)).toEqual(["four", "box", "vorrat"]);
  });

  it("Xmas-Box bleibt vorausgewählt und erhält die freigegebene Unterzeile", () => {
    expect(CAMPAIGN.defaultTier).toBe("box");
    expect(tierOfferSubline(tierByKey("box"))).toBe("4,99 € pro Dose · 2 € günstiger als zwei 4er-Boxen · versandkostenfrei");
  });
});

describe("Phasen", () => {
  const at = (iso: string) => Date.parse(iso);

  it("bis einschließlich 19.12. Lieferung vor Heiligabend", () => {
    const p = resolvePhase(at("2026-12-19T23:59:59+01:00"));
    expect(p.phase).toBe("xmas");
    expect(p.deliveryNote).toBe(CAMPAIGN.texts.deliveryBeforeChristmas);
  });

  it("ab 20.12. Lieferung nach Weihnachten", () => {
    const p = resolvePhase(at("2026-12-20T00:00:00+01:00"));
    expect(p.phase).toBe("xmas");
    expect(p.deliveryNote).toBe(CAMPAIGN.texts.deliveryAfterChristmas);
  });

  it("ab 27.12. Lagerräumung, ohne Bestandsangabe keine Zahlen", () => {
    const p = resolvePhase(at("2026-12-27T08:00:00+01:00"));
    expect(p.phase).toBe("clearance");
    expect(p.deliveryNote).toBe(CAMPAIGN.texts.clearance);
    expect(p.stock).toBeNull();
    expect(p.xmasExtra).toBeNull();
  });

  it("Januar-Seite erzwingt neutrale Lagerräumung unabhängig vom Datum", () => {
    const p = resolvePhase(at("2026-12-18T08:00:00+01:00"), "clearance");
    expect(p.phase).toBe("clearance");
    expect(p.deliveryNote).toBe(CAMPAIGN.texts.clearance);
    expect(p.xmasExtra).toBeNull();
  });
});

describe("Herkunft bis zur Bestellung", () => {
  beforeEach(() => {
    __resetCampaignAttribution();
    localStorage.clear();
    sessionStorage.clear();
  });

  it("hält Seite, Stufe und UTM fest; Klick-IDs nur mit Marketing-Einwilligung", () => {
    captureCampaignLanding("gaming", "?utm_source=meta&utm_campaign=xmas&fbclid=ABC&tw_source=fb&foo=bar");
    setCampaignTier("gaming", "duo");
    const attrs = Object.fromEntries(campaignOrderAttributes().map((a) => [a.key, a.value]));
    expect(attrs.foquz_lp).toBe("gaming_duo");
    expect(attrs.utm_source).toBe("meta");
    expect(attrs.fbclid).toBeUndefined();
    expect(attrs.tw_source).toBeUndefined();
    expect(attrs.foo).toBeUndefined();
    // Ohne Einwilligung nichts im Speicher des Geräts.
    expect(sessionStorage.getItem("foquz_campaign_attribution_v1")).toBeNull();
  });

  it("ordnet die Januar-Kampagne und gewählte Box der Bestellung zu", () => {
    captureCampaignLanding("januar", "?utm_source=meta&utm_campaign=januar");
    setCampaignTier("januar", "box");
    const attrs = Object.fromEntries(campaignOrderAttributes().map((a) => [a.key, a.value]));
    expect(attrs.foquz_lp).toBe("januar_box");
    expect(attrs.utm_campaign).toBe("januar");
  });

  it("geht in den Cart-Permalink des Onlineshops", () => {
    captureCampaignLanding("listicle_15uhr", "?utm_source=meta&utm_medium=paid_social");
    setCampaignTier("listicle_15uhr", "box");
    expect(campaignUtmParams()).toEqual([["utm_source", "meta"], ["utm_medium", "paid_social"]]);
    const url = new URL(buildOnlineStoreCartPermalink([{ variantId: "gid://shopify/ProductVariant/123", quantity: 1 }]));
    expect(url.searchParams.get("attributes[foquz_lp]")).toBe("listicle_15uhr_box");
    expect(url.searchParams.get("utm_source")).toBe("meta");
  });

  it("ohne Kampagnenseite keine zusätzlichen Attribute (bestehender Shop unverändert)", () => {
    expect(campaignOrderAttributes()).toEqual([]);
    const url = new URL(buildOnlineStoreCartPermalink([{ variantId: "gid://shopify/ProductVariant/123", quantity: 1 }]));
    expect([...url.searchParams.keys()].some((k) => k.includes("foquz_lp") || k.startsWith("utm_"))).toBe(false);
  });
});
