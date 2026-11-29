import { act, cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CartProvider, useCart, type CartItem } from "./CartContext";
import { saveStoredCart } from "@/lib/cartRules";
import { fetchOnlineCartQuote } from "@/lib/onlineCartQuote";
vi.mock("@/lib/onlineCartQuote", () => ({ fetchOnlineCartQuote: vi.fn(async () => null) }));
import { createShopifyCheckout } from "@/lib/shopify";

vi.mock("canvas-confetti", () => ({ default: { create: () => vi.fn() } }));
vi.mock("@/lib/tracking", () => ({ trackPixelAddToCart: vi.fn(), syncShopifyConsentWithTimeout: vi.fn() }));
vi.mock("@/lib/klaviyo", () => ({ trackAddedToCart: vi.fn(), variantIdFor: () => null }));
vi.mock("@/lib/shopify", async original => ({
  ...await original<typeof import("@/lib/shopify")>(),
  createShopifyCheckout: vi.fn(), isShopifyCartCompleted: vi.fn(async () => false),
  storefrontApiRequest: vi.fn(async () => null),
}));
vi.mock("@/lib/bundleOnline", async original => ({
  ...await original<typeof import("@/lib/bundleOnline")>(),
  useOnlineBundles: () => ({ "fruit-punch": "ready", "fresh-flash": "ready", "family-first": "ready", "classic-starter": "ready", "classic-squad": "ready", "classic-vorrat": "ready" }),
}));

let cart: ReturnType<typeof useCart>;
function Probe() { cart = useCart(); return null; }
const single: CartItem = { id: "PEACH PARTY", name: "PEACH PARTY", price: 7.49, qty: 1, image: "" };
const bundle = (id: string, price: number): CartItem => ({ id, name: id, price, qty: 1, image: "" });
const mount = () => render(<CartProvider><Probe /></CartProvider>);
beforeEach(() => { vi.spyOn(Date, "now").mockReturnValue(Date.parse("2026-11-26T12:00:00+01:00")); localStorage.clear(); sessionStorage.clear(); vi.clearAllMocks(); vi.mocked(fetchOnlineCartQuote).mockResolvedValue(null); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("Native bundle discount codes", () => {
  it.each([["fruit-punch", 21.9], ["fresh-flash", 27.9], ["family-first", 49.9], ["classic-starter", 21.9], ["classic-squad", 34.9], ["classic-vorrat", 59.9]] as const)(
    "%s displays only the EUR 5 campaign confirmed by Shopify", async (id, price) => {
      vi.mocked(fetchOnlineCartQuote).mockResolvedValue({ subtotal: price - 5, currency: "EUR", applicable: true, discounts: [{ kind: "code", label: "VIRALVIDEO", amount: 5 }] });
      saveStoredCart([bundle(id, price)], false); mount();
      act(() => cart.applyManualDiscountCode("VIRALVIDEO"));
      await waitFor(() => expect(cart.discountedTotal).toBe(price - 5));
      expect(cart.discountCode).toBe("VIRALVIDEO");
      expect(cart.discountCalculatedAtCheckout).toBe(false);
      expect(cart.discountLines).toEqual([{ kind: "code", label: "VIRALVIDEO", amount: 5 }]);
      expect(cart.discountedTotal).toBe(price - 5);
      expect(new URL(cart.checkoutUrl ?? "https://invalid.test").searchParams.get("discount")).toBe("VIRALVIDEO");
      expect(createShopifyCheckout).not.toHaveBeenCalled();
    },
  );
  it("keeps mixed-cart quantities and removes the code without stale savings", () => {
    saveStoredCart([bundle("fresh-flash", 27.9), single], false); mount();
    act(() => cart.applyManualDiscountCode("VIRALVIDEO"));
    act(() => cart.updateQty("fresh-flash", 2));
    expect(cart.discountCalculatedAtCheckout).toBe(true);
    expect(cart.discountLines).toEqual([]);
    expect(cart.discountedTotal).toBeCloseTo(27.9 * 2 + 7.49);
    expect(new URL(cart.checkoutUrl ?? "https://invalid.test").pathname).toContain("55628142707030:2");
    act(() => cart.clearManualDiscountCode());
    expect(cart.discountCode).toBeNull();
    expect(cart.discountedTotal).toBeCloseTo(27.9 * 2 + 7.49);
    expect(cart.discountLines).toEqual([]);
    expect(cart.discountCalculatedAtCheckout).toBe(false);
    expect(new URL(cart.checkoutUrl ?? "https://invalid.test").searchParams.has("discount")).toBe(false);
  });
  it("does not fabricate savings for an unverified code on bundles", () => {
    saveStoredCart([bundle("fresh-flash", 27.9)], false); mount();
    act(() => cart.applyManualDiscountCode("UNKNOWN20"));
    expect(cart.discountCalculatedAtCheckout).toBe(true);
    expect(cart.discountedTotal).toBe(27.9);
    expect(cart.discountLines).toEqual([]);
  });
  it("single cans retain Shopify-confirmed VIRALVIDEO allocations", async () => {
    vi.mocked(createShopifyCheckout).mockResolvedValue({ url: "https://example.test/checkout", cartId: "cart", discountedSubtotal: 16.90, discountApplicable: true, discounts: [{ kind: "code", label: "VIRALVIDEO", amount: 5 }] });
    saveStoredCart([{ ...single, qty: 3 }], false); mount();
    act(() => cart.applyManualDiscountCode("VIRALVIDEO"));
    await waitFor(() => expect(cart.discountedTotal).toBe(16.90));
    expect(cart.discountCalculatedAtCheckout).toBe(false);
    expect(cart.discountLines).toEqual([{ kind: "code", label: "VIRALVIDEO", amount: 5 }]);
  });
});
 it("retains the code below the minimum and reevaluates after quantities change", async () => {
   vi.mocked(createShopifyCheckout).mockImplementation(async (lines) => {
     const quantity = lines[0].quantity;
     const applies = quantity >= 3;
     return { url: "https://example.test/checkout", cartId: "cart", discountedSubtotal: applies ? 16.9 : quantity * 7.49,
       discountApplicable: applies, discounts: applies ? [{ kind: "code", label: "VIRALVIDEO", amount: 5 }] : [] };
   });
   saveStoredCart([{ ...single, qty: 2 }], false); mount();
   act(() => cart.applyManualDiscountCode("viralvideo"));
   await waitFor(() => expect(cart.isCheckingOut).toBe(false));
   expect(cart.discountCode).toBe("VIRALVIDEO");
   expect(cart.discountMinimumPending).toBe(true);
   expect(cart.discountedTotal).toBe(14.98);
   expect(cart.discountLines).toEqual([]);
   act(() => cart.updateQty(single.id, 3));
   await waitFor(() => expect(cart.discountedTotal).toBe(16.9));
   expect(cart.discountMinimumPending).toBe(false);
   act(() => cart.updateQty(single.id, 1));
   await waitFor(() => expect(cart.isCheckingOut).toBe(false));
   expect(cart.discountMinimumPending).toBe(true);
   expect(cart.discountLines).toEqual([]);
   expect(cart.discountCode).toBe("VIRALVIDEO");
 });
 it("does not replace a manually selected fixed code with a newsletter percentage", () => {
   saveStoredCart([bundle("classic-squad", 34.9)], false); mount();
   act(() => cart.activateNewsletterDiscount());
   act(() => cart.applyManualDiscountCode("VIRALVIDEO"));
   expect(cart.discountCode).toBe("VIRALVIDEO");
   expect(cart.activeDiscountPercent).toBe(0);
   expect(cart.discountedTotal).toBe(34.9);
 });

 describe("Percentage codes on native bundles", () => {
   it.each([["CLOUD10", 3.49], ["MATYAS", 3.49], ["LIVIO", 3.49], ["WOLKE7", 5.23], ["DROP20", 6.98]] as const)("shows %s only after Shopify confirms it", async (code, amount) => {
     vi.mocked(fetchOnlineCartQuote).mockResolvedValue({ subtotal: Math.round((34.9 - amount) * 100) / 100, currency: "EUR", applicable: true, discounts: [{ kind: "code", label: code, amount }] });
     saveStoredCart([bundle("classic-squad", 34.9)], false); mount();
     act(() => cart.applyManualDiscountCode(code));
     await waitFor(() => expect(cart.discountLines).toHaveLength(1));
     expect(cart.discountCalculatedAtCheckout).toBe(false);
     expect(cart.discountLines).toEqual([{ kind: "code", label: code, amount }]);
     expect(cart.discountedTotal).toBeCloseTo(34.9 - amount);
     expect(new URL(cart.checkoutUrl!).searchParams.get("discount")).toBe(code);
   });
   it("does not invent newsletter savings on mixed carts when Shopify is unavailable", async () => {
     saveStoredCart([bundle("classic-squad", 34.9), { ...single, qty: 2 }], false); mount();
     act(() => cart.activateNewsletterDiscount());
     await waitFor(() => expect(cart.isCheckingOut).toBe(false));
     expect(cart.discountCode).toBeNull();
     expect(cart.discountedTotal).toBeCloseTo(49.88);
     expect(cart.discountLines).toEqual([]);
     expect(cart.discountCalculatedAtCheckout).toBe(false);
     act(() => cart.updateQty("classic-squad", 2));
     expect(cart.discountedTotal).toBeCloseTo(84.78);
     expect(cart.discountLines).toEqual([]);
   });
 });

 describe("live Shopify bundle quotes", () => {
   it("uses a newly created code absent from every local table", async () => {
     vi.mocked(fetchOnlineCartQuote).mockResolvedValue({ subtotal: 30.58, currency: "EUR", applicable: true, discounts: [{ kind: "code", label: "NEW-CAMPAIGN", amount: 4.32 }] });
     saveStoredCart([bundle("classic-squad", 34.9)], false); mount();
     act(() => cart.applyManualDiscountCode("NEW-CAMPAIGN"));
     await waitFor(() => expect(cart.discountedTotal).toBe(30.58));
     expect(cart.discountCalculatedAtCheckout).toBe(false);
     expect(cart.discountLines[0].label).toBe("NEW-CAMPAIGN");
     expect(cart.discountUnavailable).toBe(false);
   });
   it("uses changed campaign rules and never falls back after Shopify rejects a code", async () => {
     vi.mocked(fetchOnlineCartQuote).mockResolvedValue({ subtotal: 34.9, currency: "EUR", applicable: false, discounts: [] });
     saveStoredCart([bundle("classic-squad", 34.9)], false); mount();
     act(() => cart.applyManualDiscountCode("CLOUD10"));
     await waitFor(() => expect(cart.discountUnavailable).toBe(true));
     expect(cart.discountedTotal).toBe(34.9);
     expect(cart.discountLines).toEqual([]);
     expect(cart.discountCode).toBe("CLOUD10");
   });
   it("ignores late quotes after a code change", async () => {
     let resolveOld!: (value: NonNullable<Awaited<ReturnType<typeof fetchOnlineCartQuote>>>) => void;
     vi.mocked(fetchOnlineCartQuote).mockImplementation((_lines, code) => code === "OLD" ? new Promise(resolve => { resolveOld = resolve; }) : Promise.resolve({ subtotal: 29.9, currency: "EUR", applicable: true, discounts: [{ kind: "code", label: code ?? "", amount: 5 }] }));
     saveStoredCart([bundle("classic-squad", 34.9)], false); mount();
     act(() => cart.applyManualDiscountCode("OLD"));
     act(() => cart.applyManualDiscountCode("NEW"));
     await waitFor(() => expect(cart.discountLines[0]?.label).toBe("NEW"));
     await act(async () => resolveOld({ subtotal: 1, currency: "EUR", applicable: true, discounts: [] }));
     expect(cart.discountedTotal).toBe(29.9);
   });
 });

 describe("No guessed discounts", () => {
   it.each(["VIRALVIDEO", "CLOUD10", "KEVIN"])("does not grant %s during an API outage", async code => {
     vi.mocked(createShopifyCheckout).mockResolvedValue(null);
     saveStoredCart([{ ...single, qty: 2 }], false); mount();
     act(() => cart.applyManualDiscountCode(code));
     await waitFor(() => expect(cart.isCheckingOut).toBe(false));
     expect(cart.discountedTotal).toBe(14.98);
     expect(cart.discountLines).toEqual([]);
     expect(cart.discountUnavailable).toBe(false);
     expect(cart.discountCalculatedAtCheckout).toBe(true);
   });
   it("does not reuse a previous bundle price while a quantity change is pending or fails", async () => {
     vi.mocked(fetchOnlineCartQuote).mockResolvedValueOnce(null).mockResolvedValueOnce({ subtotal: 16.9, currency: "EUR", applicable: true, discounts: [{ kind: "code", label: "VIRALVIDEO", amount: 5 }] }).mockResolvedValue(null);
     saveStoredCart([bundle("classic-starter", 21.9)], false); mount();
     act(() => cart.applyManualDiscountCode("VIRALVIDEO"));
     await waitFor(() => expect(cart.discountedTotal).toBe(16.9));
     act(() => cart.updateQty("classic-starter", 2));
     expect(cart.discountLines).toEqual([]);
     expect(cart.discountedTotal).toBe(43.8);
     await waitFor(() => expect(cart.isCheckingOut).toBe(false));
     expect(cart.discountCalculatedAtCheckout).toBe(true);
     expect(cart.discountLines).toEqual([]);
   });
   it("keeps Shopify's once-per-order cent rounding for two single cans", async () => {
     vi.mocked(createShopifyCheckout).mockResolvedValue({ url: "https://example.test/checkout", cartId: "cart", discountedSubtotal: 13.49, discountApplicable: true, discounts: [{ kind: "code", label: "CLOUD10", amount: 1.49 }] });
     saveStoredCart([{ ...single, qty: 2 }], false); mount();
     act(() => cart.applyManualDiscountCode("CLOUD10"));
     expect(cart.discountLines).toEqual([]);
     await waitFor(() => expect(cart.discountedTotal).toBe(13.49));
     expect(cart.discountLines[0].amount).toBe(1.49);
   });
 });

describe("No automatic campaign cart codes", () => {
  it("does not add a code at former campaign boundaries", () => {
    const now = vi.spyOn(Date, "now").mockReturnValue(Date.parse("2026-11-27T11:59:59+01:00"));
    try {
      saveStoredCart([bundle("classic-squad", 34.9)], false); mount();
      expect(cart.discountCode).toBeNull();
      now.mockReturnValue(Date.parse("2026-11-27T12:00:00+01:00"));
      act(() => window.dispatchEvent(new Event("focus")));
      expect(cart.discountCode).toBeNull();
      expect(cart.discountedTotal).toBe(34.9);
      expect(cart.discountLines).toEqual([]);
      expect(new URL(cart.checkoutUrl!).searchParams.get("discount")).toBeNull();
      now.mockReturnValue(Date.parse("2026-11-29T00:00:00+01:00"));
      act(() => window.dispatchEvent(new Event("focus")));
      expect(cart.discountCode).toBeNull();
      expect(new URL(cart.checkoutUrl!).searchParams.has("discount")).toBe(false);
    } finally { cleanup(); now.mockRestore(); }
  });
  it("preserves a manually entered VIP code during the automatic offer", () => {
    const now = vi.spyOn(Date, "now").mockReturnValue(Date.parse("2026-11-28T10:00:00+01:00"));
    try {
      saveStoredCart([bundle("classic-squad", 34.9)], false); mount();
      act(() => cart.applyManualDiscountCode("MYSTERYVIP"));
      expect(cart.discountCode).toBe("MYSTERYVIP");
      act(() => cart.clearManualDiscountCode());
      expect(cart.discountCode).toBeNull();
    } finally { cleanup(); now.mockRestore(); }
  });
});


it("accepts Shopify's confirmed automatic Black Friday allocation when the equivalent code loses priority", async () => {
  vi.spyOn(Date, "now").mockReturnValue(Date.parse("2026-11-27T13:00:00+01:00"));
  vi.mocked(fetchOnlineCartQuote).mockResolvedValue({ subtotal: 17.45, currency: "EUR", applicable: false, discounts: [{ kind: "automatic", label: "BLACK FRIDAY: 50 % auf alles – bis Sa 28.11. 23:59 Uhr", amount: 17.45 }] });
  saveStoredCart([bundle("classic-squad", 34.9)], false); mount();
  await waitFor(() => expect(cart.discountedTotal).toBe(17.45));
  expect(cart.discountUnavailable).toBe(false);
  expect(cart.discountLines[0].kind).toBe("automatic");
});


it("ignores retired persisted newsletter and unconfirmed codes", () => {
  localStorage.setItem("foquz_newsletter_discount", "true");
  localStorage.setItem("foquz_manual_discount_code", "CLOUD10");
  saveStoredCart([bundle("fresh-flash", 27.9)], false); mount();
  expect(cart.discountCode).toBeNull();
  expect(new URL(cart.checkoutUrl!).searchParams.has("discount")).toBe(false);
  expect(localStorage.getItem("foquz_newsletter_discount")).toBeNull();
  act(() => cart.activateNewsletterDiscount());
  expect(cart.discountCode).toBeNull();
});
