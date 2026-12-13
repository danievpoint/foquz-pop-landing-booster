import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import PeachParty from "./PeachParty";
import ThaiStyle from "./ThaiStyle";
import LemonBreezy from "./LemonBreezy";
import { FruitPunch, FamilyFirst } from "./FixedBundlePage";
import { __setFlavorStockForTest } from "@/lib/setMix";
import { __setOnlineBundlesForTest } from "@/lib/bundleOnline";

const state = vi.hoisted(() => ({ add: vi.fn(), available: true as boolean | null }));
vi.mock("@/contexts/CartContext", () => ({ GIFTS_ENABLED: true, GIFT_ITEMS: [{name: "FOQUZ Sticker (gratis)", image: "/sticker.png"}, {name: "Nasen-Stripes (gratis)", image: "/strips.png"}], useCart: () => ({ addToCart: state.add, isOpen: false, popupOpen: false }) }));
vi.mock("@/hooks/useProductAvailability", () => ({ useProductAvailability: () => ({ isAvailable: () => state.available }) }));
vi.mock("@/lib/klaviyo", () => ({ trackViewedProduct: vi.fn(), variantIdFor: () => null }));
vi.mock("@/lib/shopify", () => ({ SHOPIFY_PRODUCT_ID_BY_HANDLE: {}, fetchProductGalleryImages: () => Promise.resolve([]), shopifyImageUrl: (url: string) => url, shopifyImageSrcSet: () => undefined, VARIANT_GID_BY_ID: {}, storefrontApiRequest: () => Promise.resolve(null) }));
vi.mock("@/components/Navbar", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));
vi.mock("@/components/SeoHead", () => ({ default: () => null }));
vi.mock("@/components/LooxRating", () => ({ default: () => null }));
vi.mock("@/components/LooxReviews", () => ({ default: () => null }));
vi.mock("@/components/AutoVideo", () => ({ default: () => null }));
beforeEach(() => {
  __setFlavorStockForTest({ "THAI STYLE": { available: false, qty: 0 } });
  state.add.mockClear(); state.available = true;
  // Onlineshop: 3er/4er verifiziert, 8er noch mit altem Titel.
  __setOnlineBundlesForTest({ "double-punch": "ready", "six-pack-splash": "ready", "melonberry-fruit-bash": "unverified" });
  vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} unobserve() {} });
  (Element.prototype as unknown as { scrollTo: () => void }).scrollTo = () => {};
});
afterEach(async () => { await act(async () => {}); cleanup(); vi.unstubAllGlobals(); delete (Element.prototype as unknown as { scrollTo?: () => void }).scrollTo; });

function page(handle = "peach-party") {
  return render(<MemoryRouter initialEntries={[`/produkt/${handle}`]}><Routes>
    <Route path="/produkt/peach-party" element={<PeachParty />} />
    <Route path="/produkt/thai-style" element={<ThaiStyle />} />
    <Route path="/produkt/lemon-breezy" element={<LemonBreezy />} />
    <Route path="/produkt/fruit-punch" element={<FruitPunch />} />
    <Route path="/produkt/family-first" element={<FamilyFirst />} />
  </Routes></MemoryRouter>);
}

describe("Watermelon and Blueberry bundles", () => {
  it("keeps 2/6/8 visible when Thai stock changes", () => {
    page();
    for (const available of [true, false]) {
      act(() => __setFlavorStockForTest({ "THAI STYLE": { available, qty: available ? 8 : 0 } }));
      expect(screen.getByRole("button", { name: /2 DOSEN – DOUBLE PUNCH/ })).toHaveTextContent("9,90 €");
      expect(screen.getByRole("button", { name: /6 DOSEN – SIX PACK SPLASH/ })).toHaveTextContent("27,90 €");
      expect(screen.getByRole("button", { name: /8 DOSEN – MELONBERRY FRUIT BASH/ })).toHaveTextContent("34,90 €");
    }
  });
});

describe("Imported product pages keep Shopify identities", () => {
  it.each([['peach-party', 'PEACH PARTY'], ['thai-style', 'THAI STYLE'], ['lemon-breezy', 'LEMON BREEZY']])("buys the correct single and real bundle on %s", (handle, name) => {
    page(handle);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(name);
    fireEvent.click(screen.getByRole('button', { name: /^1 DOSE/ }));
    fireEvent.click(screen.getByRole('button', { name: /IN DEN WARENKORB \u2013/ }));
    expect(state.add).toHaveBeenLastCalledWith(1, expect.objectContaining({ id: name, price: 7.49 }));
    state.add.mockClear();
    fireEvent.click(screen.getByRole('button', { name: /6 DOSEN – SIX PACK SPLASH/ }));
    fireEvent.click(screen.getByRole('button', { name: /IN DEN WARENKORB \u2013/ }));
    expect(state.add).toHaveBeenLastCalledWith(1, expect.objectContaining({ id: 'six-pack-splash', price: 27.9 }));
  });
  it('switches product content and cart identity with the flavor selector', () => {
    page();
    fireEvent.click(screen.getByRole('button', { name: /^1 DOSE/ }));
    expect(screen.queryByRole('button', { name: /THAI STYLE Kräuter/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Sorte wählen: PEACH PARTY' }));
    fireEvent.click(screen.getByRole('button', { name: /THAI STYLE Kräuter/ }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('THAI STYLE');
    expect(screen.getByRole('button', { name: 'Sorte wählen: THAI STYLE' })).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(screen.getByRole('button', { name: 'Sorte wählen: THAI STYLE' }));
    fireEvent.keyDown(screen.getByRole('group', { name: 'Sorten zur Auswahl' }), { key: 'Escape' });
    expect(screen.getByRole('button', { name: 'Sorte wählen: THAI STYLE' })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Sorte wählen: THAI STYLE' }));
    fireEvent.click(screen.getByRole('button', { name: /LEMON BREEZY Zitrone/ }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('LEMON BREEZY');
    fireEvent.click(screen.getByRole('button', { name: 'KURZ RIECHEN, AB AUF WOLKE 7' }));
    expect(state.add).toHaveBeenLastCalledWith(1, expect.objectContaining({ id: 'LEMON BREEZY' }));
  });
  it('blocks sold-out purchases and does not invent availability', () => {
    state.available = false; page();
    fireEvent.click(screen.getByRole('button', { name: /^1 DOSE/ }));
    expect(screen.getByRole('button', { name: /IN DEN WARENKORB \u2013/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'KURZ RIECHEN, AB AUF WOLKE 7' })).toBeDisabled();
    cleanup(); state.available = null; page(); fireEvent.click(screen.getByRole('button', { name: /^1 DOSE/ }));
    expect(screen.queryByText(/AUF LAGER/)).not.toBeInTheDocument();
  });
  it('opens FAQs and updates the comparison carousel', () => {
    page();
    const faq = screen.getByRole('button', { name: 'Wofür ist FOQUZ?' });
    fireEvent.click(faq); expect(faq).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Nächster Vergleich' }));
    expect(document.querySelector('[style*="translateX(-100%)"]')).not.toBeNull();
  });
  it('buys the new duo with its own identity and approved price', () => {
    page('fruit-punch');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('DOUBLE PUNCH');
    expect(screen.getByText('1× WATERMELON FLEX')).toBeInTheDocument();
    expect(screen.getByText('1× BLUEBERRY FLOW')).toBeInTheDocument();
    expect(screen.queryByText('1× PEACH PARTY')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /IN DEN WARENKORB \u2013/ }));
    expect(state.add).toHaveBeenLastCalledWith(1, expect.objectContaining({ id: 'double-punch', price: 9.9 }));
  });
  it('Family First stays BALD BESTELLBAR until the online shop shows the new bundle data', () => {
    page('family-first');
    screen.getAllByRole('button', { name: /BALD BESTELLBAR/ }).forEach((button) => expect(button).toBeDisabled());
    expect(state.add).not.toHaveBeenCalled();
  });

});
