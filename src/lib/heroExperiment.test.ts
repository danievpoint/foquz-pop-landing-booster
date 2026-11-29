// @vitest-environment-options {"url":"https://www.foquz.de/"}
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
const state = vi.hoisted(() => ({ consent: false, rpc: vi.fn() }));
vi.mock("./consent", () => ({ CONSENT_CHANGE_EVENT: "test-consent-change", hasConsent: () => state.consent }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: state.rpc } }));
const listeners: Array<EventListenerOrEventListenerObject> = [];
beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
  window.history.replaceState({}, "", "/");
  state.consent = false;
  state.rpc.mockReset().mockResolvedValue({ error: null });
  vi.stubGlobal("crypto", {
    randomUUID: () => "12345678-1234-4234-8234-123456789abc",
    getRandomValues: (a: Uint8Array) => { a[0] = 0; return a; },
  });
  const original = window.addEventListener.bind(window);
  vi.spyOn(window, "addEventListener").mockImplementation((name, listener, options) => {
    if (name === "test-consent-change") listeners.push(listener);
    original(name, listener, options);
  });
});
afterEach(() => {
  listeners.splice(0).forEach(l => window.removeEventListener("test-consent-change", l));
  vi.restoreAllMocks(); vi.unstubAllGlobals();
});
describe("Christmas hero experiment", () => {
  it("shows an image without consent but writes and sends nothing", async () => {
    const h = await import("./heroExperiment");
    expect(h.heroVariant()).toBe("A");
    await h.trackHeroEvent("exposure");
    expect(h.heroOrderAttributes()).toEqual([]);
    expect(localStorage.length).toBe(0);
    expect(state.rpc).not.toHaveBeenCalled();
  });
  it("maps both random buckets to matching mobile/desktop motifs", async () => {
    vi.stubGlobal("crypto", { ...crypto, randomUUID: () => "12345678-1234-4234-8234-123456789abc", getRandomValues: (a: Uint8Array) => { a[0] = 255; return a; } });
    const h = await import("./heroExperiment");
    expect(h.heroVariant()).toBe("B");
    expect(h.christmasHeroImages()).toEqual({ desktop: "/images/hero/xmas-santa-desktop.png", mobile: "/images/hero/xmas-santa-mobile.png" });
    expect(h.christmasHeroImages("A").mobile).toContain("gift-mobile");
  });
  it("deduplicates stages, persists assignment and passes attribution only after exposure", async () => {
    state.consent = true;
    const h = await import("./heroExperiment");
    expect(h.heroOrderAttributes()).toEqual([]);
    await h.trackHeroEvent("checkout");
    expect(state.rpc).not.toHaveBeenCalled();
    await h.trackHeroEvent("exposure");
    await h.trackHeroEvent("exposure");
    await h.trackHeroEvent("hero_click");
    await h.trackHeroEvent("hero_click");
    expect(state.rpc).toHaveBeenCalledTimes(2);
    expect(h.heroOrderAttributes()).toContainEqual({ key: "foquz_hero_variant", value: "A" });
    const saved = localStorage.getItem(h.HERO_STORAGE);
    expect(JSON.parse(saved!).exposed).toBe(true);
    vi.resetModules();
    const reloaded = await import("./heroExperiment");
    expect(reloaded.heroVariant()).toBe("A");
    expect(reloaded.heroOrderAttributes()).toEqual(h.heroOrderAttributes());
  });
  it("excludes forced previews even after navigating elsewhere", async () => {
    state.consent = true;
    window.history.replaceState({}, "", "/?hero_preview=B");
    const h = await import("./heroExperiment");
    expect(h.heroVariant()).toBe("B");
    window.history.replaceState({}, "", "/produkt/example");
    await h.trackHeroEvent("exposure");
    expect(state.rpc).not.toHaveBeenCalled();
    expect(h.heroOrderAttributes()).toEqual([]);
    expect(localStorage.length).toBe(0);
  });
  it("does not lose a click while exposure is being saved", async () => {
    state.consent = true;
    const h = await import("./heroExperiment");
    await Promise.all([h.trackHeroEvent("exposure"), h.trackHeroEvent("hero_click")]);
    expect(state.rpc.mock.calls.map(c => c[1].p_event)).toEqual(["exposure", "hero_click"]);
  });
  it("does not attribute failed measurements and allows retry", async () => {
    state.consent = true;
    state.rpc.mockResolvedValueOnce({ error: new Error("offline") });
    const h = await import("./heroExperiment");
    await h.trackHeroEvent("exposure");
    expect(h.heroOrderAttributes()).toEqual([]);
    await h.trackHeroEvent("exposure");
    expect(h.heroOrderAttributes()).toHaveLength(3);
  });
  it("revocation removes persistence and attribution immediately", async () => {
    state.consent = true;
    const h = await import("./heroExperiment");
    await h.trackHeroEvent("exposure");
    state.consent = false;
    window.dispatchEvent(new Event("test-consent-change"));
    expect(localStorage.getItem(h.HERO_STORAGE)).toBeNull();
    expect(h.heroOrderAttributes()).toEqual([]);
    await h.trackHeroEvent("checkout");
    expect(state.rpc).toHaveBeenCalledTimes(1);
  });
  it("adds experiment attribution to the native bundle permalink", async () => {
    state.consent = true;
    const h = await import("./heroExperiment");
    await h.trackHeroEvent("exposure");
    const { buildOnlineStoreCartPermalink } = await import("./shopify");
    const url = new URL(buildOnlineStoreCartPermalink([{ variantId: "gid://shopify/ProductVariant/55628142707030", quantity: 1 }]));
    expect(url.searchParams.get("attributes[foquz_hero_variant]")).toBe("A");
    expect(url.searchParams.get("attributes[foquz_experiment]")).toBe(h.HERO_EXPERIMENT);
  });
  it("adds attribution to Storefront cart creation for single products", async () => {
    state.consent = true;
    const h = await import("./heroExperiment");
    await h.trackHeroEvent("exposure");
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: { cartCreate: { cart: null } } }) });
    vi.stubGlobal("fetch", fetchMock);
    const { createShopifyCheckout } = await import("./shopify");
    await createShopifyCheckout([{ variantId: "gid://shopify/ProductVariant/52867405513046", quantity: 1 }]);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).variables.input.attributes).toEqual(h.heroOrderAttributes());
  });
});
