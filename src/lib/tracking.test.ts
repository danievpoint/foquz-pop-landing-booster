import { beforeEach, describe, expect, it, vi } from "vitest";
import { CONSENT_STORAGE_KEY, CONSENT_VERSION, __resetConsentMemory } from "./consent";
import { trackPixelAddToCart } from "./tracking";

describe("Meta AddToCart für die Kampagnen-4er-Box", () => {
  beforeEach(() => {
    localStorage.clear();
    __resetConsentMemory();
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify({
      necessary: true,
      analytics: false,
      marketing: true,
      reviews: false,
      choiceMade: true,
      timestamp: new Date().toISOString(),
      version: CONSENT_VERSION,
    }));
  });

  it("sendet den Shopify-Variantenwert 20,90 und EUR", () => {
    const fbq = vi.fn();
    window.fbq = fbq;

    trackPixelAddToCart({
      contentId: "gid://shopify/ProductVariant/57355055399254",
      name: "4er-Box (2× Blueberry Flow + 2× Watermelon Flex)",
      value: 20.9,
      quantity: 1,
    });

    expect(fbq).toHaveBeenCalledWith("track", "AddToCart", expect.objectContaining({
      content_ids: ["gid://shopify/ProductVariant/57355055399254"],
      value: 20.9,
      quantity: 1,
      currency: "EUR",
    }));
  });
});
