import { beforeEach, describe, expect, it } from "vitest";
import { CAMPAIGN, SINGLE_CAN_PRICE, tierCans, tierPerCan } from "./config";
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
    expect(CAMPAIGN.tiers.map(tierPerCan)).toEqual([5.45, 4.99, 4.91]);
  });

  it("Xmas-Box ist vorausgewählt", () => {
    expect(CAMPAIGN.defaultTier).toBe("box");
  });
});

describe("Phasen", () => {
  const at = (iso: string) => Date.parse(iso);

  it("bis 17.12. Lieferung vor Heiligabend", () => {
    const p = resolvePhase(at("2026-12-17T22:00:00+01:00"));
    expect(p.phase).toBe("xmas");
    expect(p.deliveryNote).toBe(CAMPAIGN.texts.deliveryBeforeChristmas);
  });

  it("ab 18.12. Lieferung nach Weihnachten", () => {
    const p = resolvePhase(at("2026-12-18T00:30:00+01:00"));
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
