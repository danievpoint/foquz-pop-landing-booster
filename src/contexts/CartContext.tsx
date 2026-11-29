import { HERO_CHANGE, heroOrderAttributes, trackHeroEvent } from "@/lib/heroExperiment";
import { SALE_START, SALE_END, BLACK_FRIDAY_CODE } from "@/lib/blackFriday";
import { useCampaignActive } from "@/hooks/use-campaign-active";
import { fetchOnlineCartQuote, type OnlineCartQuote } from "@/lib/onlineCartQuote";
import { fixedDiscountRule } from "@/lib/discountRules";
import { createContext, useContext, useState, ReactNode, useCallback, useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import { buildOnlineStoreCartPermalink, ONLINE_STORE_BUNDLE_VARIANTS, createShopifyCheckout, isShopifyCartCompleted, VARIANT_GID_BY_ID, type DiscountLine } from "@/lib/shopify";
import { getPendingDiscountCode, setPendingDiscountCode } from "@/lib/attribution";
import { trackAddedToCart, variantIdFor, type KlaviyoCartLine } from "@/lib/klaviyo";
import { AddToCartTracker } from "@/lib/addToCartTracker";
import { CONSENT_CHANGE_EVENT, hasConsent } from "@/lib/consent";
import { trackPixelAddToCart, syncShopifyConsentWithTimeout } from "@/lib/tracking";
import giftSticker from "@/assets/gift-sticker.png.asset.json";
import giftNasenstripes from "@/assets/gift-nasenstripes.jpg.asset.json";
import { isSoldOutSingleItem } from "@/lib/singleSalePolicy";
import { FIXED_SET_MIX, useFlavorStock, ensureFlavorStock, getFlavorStock, startFlavorStockPolling, refreshFlavorStock, SET_FLAVORS, SET_SIZE_BY_BUNDLE_ID, RETIRED_SET_IDS } from "@/lib/setMix";
import { BUNDLE_CHECKOUT_READY, BUNDLE_PRICES, SET_FILL_ENABLED } from "@/data/products";
import { onlineBundleByCartId, refreshOnlineBundles, useOnlineBundles } from "@/lib/bundleOnline";

const SET_CAN_PRICE = 7.49;
import { CART_STORAGE_KEY, CHECKOUT_PENDING_KEY, cartFingerprint, hasCheckoutFreeShipping, isFixedBundleItem, isSetCan, isRetiredSetItem, readStoredCart, reconcileCart, planFillToSet, saveStoredCart, type FillPlan } from "@/lib/cartRules";
export { SOLD_OUT_SINGLE_IDS } from "@/lib/singleSalePolicy";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  qty: number;
  /** Teil eines frei gewählten Sets (3/5/10) – geht als Einzeldose mit `_set` nach Shopify. */
  setSize?: number;
  flavor?: string;
}

interface CartContextType {
  items: CartItem[];
  count: number;
  total: number;
  discountedTotal: number;
  hasNewsletterDiscount: boolean;
  discountCode: string | null;
  activeDiscountPercent: number;
  /** Shopify-Rabatte für den aktuellen Warenkorb, getrennt nach automatisch/Code. */
  discountLines: DiscountLine[];
  /** No Shopify price is confirmed yet for the selected code and cart. */
  discountCalculatedAtCheckout: boolean;
  discountMinimumPending: boolean;
  discountUnavailable: boolean;
  manualDiscountCode: string | null;
  applyManualDiscountCode: (code: string) => void;
  clearManualDiscountCode: () => void;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (qty?: number, product?: Omit<CartItem, "qty">) => void;
  /** Warenkorb auf ein 3er/5er/10er Set auffüllen (bestehende Sorten bleiben). */
  fillCartToSet: (target: number, expected: FillPlan["added"]) => Promise<boolean>;
  planFill: (target: number) => FillPlan | null;
  markCheckoutPending: () => void;
  removeFromCart: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  activateNewsletterDiscount: () => void;
  /** Aktion "3 für 2": Warenkorb enthält mindestens 2 bezahlte Einzeldosen. */
  freeCanEligible: boolean;
  /** Name der gewählten Gratis-Sorte (oder null, solange nichts gewählt ist). */
  freeCanFlavor: string | null;
  chooseFreeCan: (flavor: { name: string; image: string }) => void;
  popupOpen: boolean;
  setPopupOpen: (v: boolean) => void;
  lastAddedProductId: string | null;
  addToCartTimestamp: number;
  checkout: () => Promise<void>;
  isCheckingOut: boolean;
  checkoutUrl: string | null;
  /** Sorten im Warenkorb, die Shopify aktuell als nicht lieferbar meldet – Kasse gesperrt. */
  unavailableFlavors: string[];
  /** Prio-Versand als Zusatzposition (zählt nicht zur Gratisversand-Schwelle). */
  prioShipping: boolean;
  setPrioShipping: (v: boolean) => void;
}

const CartContext = createContext<CartContextType>({
  items: [],
  count: 0,
  total: 0,
  discountedTotal: 0,
  hasNewsletterDiscount: false,
  discountCode: null,
  activeDiscountPercent: 0,
  discountLines: [],
  discountCalculatedAtCheckout: false,
  discountMinimumPending: false,
  discountUnavailable: false,
  manualDiscountCode: null,
  applyManualDiscountCode: () => {},
  clearManualDiscountCode: () => {},
  isOpen: false,
  openCart: () => {},
  closeCart: () => {},
  addToCart: () => {},
  fillCartToSet: async () => false,
  planFill: () => null,
  markCheckoutPending: () => {},
  removeFromCart: () => {},
  updateQty: () => {},
  activateNewsletterDiscount: () => {},
  freeCanEligible: false,
  freeCanFlavor: null,
  chooseFreeCan: () => {},
  popupOpen: false,
  setPopupOpen: () => {},
  lastAddedProductId: null,
  addToCartTimestamp: 0,
  checkout: async () => {},
  isCheckingOut: false,
  checkoutUrl: null,
  unavailableFlavors: [],
  prioShipping: false,
  setPrioShipping: () => {},
});

export const PRIO_SHIPPING_ID = "prio-versand";
export const PRIO_SHIPPING_PRICE = 1.95;

export const useCart = () => useContext(CartContext);

const DEFAULT_PRODUCT: Omit<CartItem, "qty"> = {
  id: "bundle",
  name: "FOQUZ Bundle",
  price: 21.90,
  image: "",
};

// Gratis-Zugaben: liegen automatisch im Warenkorb, sobald das Power Bundle
// enthalten ist. Nicht einzeln kaufbar, nicht entfernbar.
// FEATURE-FLAG: auf `true` setzen, um die Gratis-Zugaben wieder zu aktivieren.
export const GIFTS_ENABLED = true;
const BUNDLE_IDS = ["bundle", "starter-bundle", "squad-bundle", "vorrats-bundle"];
export const GIFT_ITEMS: Omit<CartItem, "qty">[] = [
  { id: "gift-nasenstripes", name: "Nasen-Stripes (gratis)", price: 0, image: giftNasenstripes.url },
  { id: "gift-sticker", name: "FOQUZ Sticker (gratis)", price: 0, image: giftSticker.url },
];
export const GIFT_ITEM_IDS = GIFT_ITEMS.map((g) => g.id);
export const isGiftItem = (id: string) => GIFTS_ENABLED && GIFT_ITEM_IDS.includes(id);
const isGiftItemId = (id: string) => GIFT_ITEM_IDS.includes(id);

// ---- Kampagne "3 FÜR 2": ab 2 Einzeldosen ist die dritte Dose gratis. ----
// FEATURE-FLAG: auf `false` setzen, um die Aktion zu beenden.
export const THREE_FOR_TWO_ENABLED = false;
export const THREE_FOR_TWO_CODE = "3FUER2";
// Einzeldosen werden über ihren Produktnamen als Warenkorb-ID geführt.
export const SINGLE_CAN_IDS = ["PEACH PARTY", "THAI STYLE", "LEMON BREEZY", "WATERMELON FLEX", "BLUEBERRY FLOW"];
const FREE_CAN_PREFIX = "free:";
export const isFreeCanItem = (id: string) => id.startsWith(FREE_CAN_PREFIX);
export const freeCanFlavorOf = (id: string) => id.slice(FREE_CAN_PREFIX.length);


const MANUAL_CODE_KEY = "foquz_manual_discount_code";
// Muss identisch zu Shopify-Versandprofil (Zone DE) sein. Änderungen in
// Shopify müssen hier nachgezogen werden – Storefront API liefert die
// Versandschwelle nicht aus.
const FREE_SHIPPING_THRESHOLD = 29;
// Bundles, die unabhängig vom Warenwert (auch mit Rabatt) immer versandfrei sind.
export const ALWAYS_FREE_SHIPPING_IDS = ["squad-bundle", "vorrats-bundle"];
// Nur diese Bundles enthalten Nasenstrips + Sticker als Extras.
const GIFT_BUNDLE_IDS = ["squad-bundle", "vorrats-bundle"];


const CONFETTI_COLORS = [
  "#ffd618", "#ff4d8d", "#00d4aa", "#ff6b6b", "#75559f",
  "#00cec9", "#ff9f43", "#e84393", "#55efc4", "#a29bfe",
  "#fdcb6e", "#ffffff",
];

let confettiCanvas: HTMLCanvasElement | null = null;
let confettiInstance: ReturnType<typeof confetti.create> | null = null;

const getConfettiInstance = () => {
  if (confettiInstance) return confettiInstance;
  confettiCanvas = document.createElement("canvas");
  confettiCanvas.style.position = "fixed";
  confettiCanvas.style.top = "0";
  confettiCanvas.style.left = "0";
  confettiCanvas.style.width = "100vw";
  confettiCanvas.style.height = "100vh";
  confettiCanvas.style.pointerEvents = "none";
  confettiCanvas.style.zIndex = "99999";
  document.body.appendChild(confettiCanvas);
  confettiInstance = confetti.create(confettiCanvas, { resize: true });
  return confettiInstance;
};

const fireCelebrationConfetti = () => {
  const myConfetti = getConfettiInstance();
  void myConfetti({
    particleCount: 120, spread: 160, origin: { x: 0.5, y: 0.1 },
    gravity: 1.4, ticks: 140, startVelocity: 28, decay: 0.93, scalar: 1.1, colors: CONFETTI_COLORS,
  });
  const origins = [
    { x: 0.1, y: 0.03 }, { x: 0.3, y: 0.02 }, { x: 0.5, y: 0.03 },
    { x: 0.7, y: 0.02 }, { x: 0.9, y: 0.03 },
  ];
  void Promise.all(
    origins.map((origin, i) =>
      myConfetti({
        particleCount: 60, spread: 90, origin, gravity: 1.3, ticks: 150,
        startVelocity: 30, decay: 0.93, scalar: 1.0, colors: CONFETTI_COLORS, drift: (i - 2) * 0.15,
      })
    )
  );
};


const DISCOUNT_KEY = "foquz_newsletter_discount";
const NEWSLETTER_DISCOUNT_CODE = "CLOUD10";

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [restored] = useState(readStoredCart);
  const [items, setRawItems] = useState<CartItem[]>(() => reconcileCart(restored.items, GIFT_ITEMS, GIFTS_ENABLED));
  const setItems = useCallback((update: CartItem[] | ((previous: CartItem[]) => CartItem[])) => {
    setRawItems((previous) => reconcileCart(typeof update === "function" ? update(previous) : update, GIFT_ITEMS, GIFTS_ENABLED));
  }, []);
  const [isOpen, setIsOpen] = useState(false);
  const [hasNewsletterDiscount, setHasNewsletterDiscount] = useState(() => {
    return localStorage.getItem(DISCOUNT_KEY) === "true";
  });
  const [popupOpen, setPopupOpen] = useState(false);
  const [lastAddedProductId, setLastAddedProductId] = useState<string | null>(null);
  const [addToCartTimestamp, setAddToCartTimestamp] = useState(0);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [attributionKey, setAttributionKey] = useState(() => JSON.stringify(heroOrderAttributes()));
  useEffect(() => {
    const update = () => setAttributionKey(JSON.stringify(heroOrderAttributes()));
    window.addEventListener(HERO_CHANGE, update);
    return () => window.removeEventListener(HERO_CHANGE, update);
  }, []);
  const [checkoutRetry, setCheckoutRetry] = useState(0);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [shopifyDiscountedSubtotal, setShopifyDiscountedSubtotal] = useState<number | null>(null);
  const [shopifyDiscountApplicable, setShopifyDiscountApplicable] = useState(true);
  const [shopifyDiscounts, setShopifyDiscounts] = useState<DiscountLine[]>([]);
  const [prioShipping, setPrioShipping] = useState(restored.prioShipping);
  const [bundleQuote, setBundleQuote] = useState<{ key: string; quote: OnlineCartQuote } | null>(null);
  const [resolvedKey, setResolvedKey] = useState<string | null>(null);
  const currentKeyRef = useRef("");
  const cartFingerprintRef = useRef("");
  const checkoutIdKeyRef = useRef<string | null>(null);
  useEffect(() => { saveStoredCart(items, prioShipping); }, [items, prioShipping]);
  const shopifyCartIdRef = useRef<string | null>(null);

  const liveStock = useFlavorStock();
  const onlineStock = useOnlineBundles();
  const unavailableFlavors = Array.from(new Set(items
    .filter((i) => i.qty > 0)
    .map((i) => i.flavor ?? (isFreeCanItem(i.id) ? freeCanFlavorOf(i.id) : i.id))
    .filter((f) => liveStock?.[f]?.available === false)
    // Alte 3/5/10-Bundles: nicht still auf die neuen Bundle-Varianten umdeuten → Kasse gesperrt.
    .concat(items.filter((i) => i.qty > 0 && (isRetiredSetItem(i) || (onlineBundleByCartId(i.id) && onlineStock?.[i.id] !== "ready"))).map((i) => i.name))));
  const hasSoldOutSingle = items.some((item) => (!isSetCan(item) && isSoldOutSingleItem(item.id)));
  useEffect(() => {
    if (!hasSoldOutSingle) return;
    setItems((previous) => previous.filter((item) => !(!isSetCan(item) && isSoldOutSingleItem(item.id))));
    shopifyCartIdRef.current = null;
    setCheckoutUrl(null);
    setShopifyDiscountedSubtotal(null);
    toast.error("Eine Sorte ist einzeln nicht mehr erhältlich und wurde aus deinem Warenkorb entfernt. Sets bleiben unverändert.");
  }, [hasSoldOutSingle]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const activateNewsletterDiscount = useCallback(() => {
    localStorage.setItem(DISCOUNT_KEY, "true");
    setHasNewsletterDiscount(true);
  }, []);

  // Wird weiter unten bei jedem Render aktualisiert.
  const freeCanEligibleRef = useRef(false);

  const [manualDiscountCode, setManualDiscountCode] = useState<string | null>(() => {
    // A code coming from /discount/:code wins over a previously stored one.
    return getPendingDiscountCode() ?? localStorage.getItem(MANUAL_CODE_KEY);
  });

  const applyManualDiscountCode = useCallback((code: string) => {
    const normalized = code.trim().toUpperCase();
    if (!normalized) return;
    // Der Aktionscode wird ausschließlich automatisch gesetzt (Gratis-Dose).
    if (normalized === THREE_FOR_TWO_CODE) {
      toast.error(THREE_FOR_TWO_ENABLED
        ? "Die 3-für-2-Aktion wird automatisch angewendet, sobald 2 Dosen im Warenkorb liegen."
        : "Die 3-für-2-Aktion ist aktuell nicht aktiv.");
      return;
    }
    // Während die 3-für-2-Aktion greift, ist kein anderer Code kombinierbar.
    if (freeCanEligibleRef.current) {
      toast.error("Mit der 3-für-2-Aktion sind keine weiteren Rabattcodes kombinierbar.");
      return;
    }
    localStorage.setItem(MANUAL_CODE_KEY, normalized);
    setPendingDiscountCode(normalized);
    setManualDiscountCode(normalized);

    // Code changes use the same keyed preparation pipeline as item changes.
    // No independent mutation may publish a result for an older cart/code.

  }, []);

  const clearManualDiscountCode = useCallback(() => {
    localStorage.removeItem(MANUAL_CODE_KEY);
    setPendingDiscountCode(null);
    setManualDiscountCode(null);
  }, []);

  const pendingKlaviyoAdd = useRef<CartItem | null>(null);
  /** Erfolgreiche Aktionen, deren Klaviyo-Event auf den bestätigten Shopify-Warenkorb wartet. */
  const trackerRef = useRef<AddToCartTracker<CartItem, { lines: KlaviyoCartLine[]; prio: boolean }> | null>(null);
  if (!trackerRef.current) trackerRef.current = new AddToCartTracker();
  const tracker = trackerRef.current;
  // Widerruf: gesammelte Aktionen endgültig verwerfen (keine Wiederbelebung nach neuer Zustimmung).
  useEffect(() => {
    const onChange = () => { if (!hasConsent("marketing")) tracker.clear(); };
    window.addEventListener(CONSENT_CHANGE_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_CHANGE_EVENT, onChange);
  }, [tracker]);
  useEffect(() => { ensureFlavorStock(); return startFlavorStockPolling(); }, []);
  const setAddInFlight = useRef(false);

  const addToCart = useCallback((qty = 1, product?: Omit<CartItem, "qty">) => {
    const p = product || DEFAULT_PRODUCT;
    // Gratis-Zugaben können nicht direkt gekauft werden.
    if (isGiftItem(p.id)) return;
    // Ausverkaufte Einzeldosen (z. B. THAI STYLE) können nicht einzeln gekauft werden.
    if (isSoldOutSingleItem(p.id) && !isSetCan({ ...p, qty })) return;
    if (!Number.isInteger(qty) || qty <= 0) return;
    // Alte 3/5/10-Sets sind nicht mehr bestellbar (bestehende Warenkörbe bleiben unverändert).
    if (RETIRED_SET_IDS.includes(p.id)) { toast.error("Dieses Set gibt es nicht mehr. Bitte wähle eines der neuen Bundles."); return; }
    const setSize = SET_SIZE_BY_BUNDLE_ID[p.id];
    if (setSize) {
      // Feste Bundles = eine Zeile mit der echten Shopify-Bundle-Variante (Onlineshop-Checkout).
      if (!BUNDLE_CHECKOUT_READY) { toast.error("Dieses Bundle ist bald bestellbar."); return; }
      if (setAddInFlight.current) return;
      setAddInFlight.current = true;
      void (async () => {
        try {
          // Direkt vor dem Hinzufügen frisch gegen den Onlineshop prüfen (Titel, Variante, Preis, Bestand).
          const online = await refreshOnlineBundles();
          if (!online) { toast.error("Der aktuelle Bestand konnte nicht geprüft werden. Bitte versuche es gleich noch einmal."); return; }
          if (online[p.id] === "unverified") { toast.error("Dieses Bundle ist bald bestellbar."); return; }
          if (online[p.id] !== "ready") { toast.error("Dieses Bundle ist gerade nicht lieferbar."); return; }
          const b = onlineBundleByCartId(p.id)!;
          const line = { id: b.cartId, name: b.title.includes("BUNDLE") ? b.title : `${b.title} – ${b.size}ER BUNDLE`, price: BUNDLE_PRICES[setSize], image: p.image };
          setItems((prev) => {
            const existing = prev.find((i) => i.id === line.id);
            return existing ? prev.map((i) => (i.id === line.id ? { ...i, qty: Math.min(999, i.qty + qty) } : i)) : [...prev, { ...line, qty }];
          });
          pendingKlaviyoAdd.current = { ...line, qty };
          tracker.enqueue({ ...line, qty }, hasConsent("marketing"));
          setLastAddedProductId(p.id);
          setAddToCartTimestamp(Date.now());
          fireCelebrationConfetti();
          setIsOpen(true);
        } finally {
          setAddInFlight.current = false;
        }
      })();
      return;
    }
    setItems((prev) => {
      const existing = prev.find((i) => i.id === p.id);
      if (existing) {
        return prev.map((i) => (i.id === p.id ? { ...i, qty: i.qty + qty } : i));
      }
      return [...prev, { ...p, qty }];
    });

    pendingKlaviyoAdd.current = { ...p, qty };
    tracker.enqueue({ ...p, qty }, hasConsent("marketing"));
    setLastAddedProductId(p.id);
    setAddToCartTimestamp(Date.now());

    fireCelebrationConfetti();
    setIsOpen(true);
  }, []);


  const removeFromCart = useCallback((id: string) => {
    if (isGiftItem(id)) return;
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const updateQty = useCallback((id: string, qty: number) => {
    if (isGiftItem(id)) return;
    if (!Number.isInteger(qty) || qty > 999) return;
    if (qty <= 0) {
      setItems((prev) => prev.filter((i) => i.id !== id));
    } else {
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty } : i)));
    }
  }, []);

  const itemsRef = useRef(items);
  itemsRef.current = items;
  const fillInFlight = useRef(false);
  const flavorImages = Object.fromEntries(SET_FLAVORS.map((f) => [f.name, f.image]));
  const planFill = useCallback(
    (target: number) => !SET_FILL_ENABLED ? null : planFillToSet(items, target, getFlavorStock(), flavorImages, SET_CAN_PRICE, FIXED_SET_MIX),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items]
  );

  const fillCartToSet = useCallback(async (target: number, expected: FillPlan["added"]) => {
    if (fillInFlight.current) return false; // Doppelklick/schnelle Aktionen: no-op
    if (!SET_FILL_ENABLED) return false; // Keine freien Sets mehr – Bundles sind feste Shopify-Produkte
    fillInFlight.current = true;
    try {
      const before = itemsRef.current;
      // Bestand direkt vor der Aktion neu prüfen.
      const fresh = await refreshFlavorStock();
      if (!fresh) {
        toast.error("Der aktuelle Bestand konnte nicht geprüft werden. Bitte versuche es gleich noch einmal.");
        return false;
      }
      if (itemsRef.current !== before) return false; // Warenkorb hat sich inzwischen geändert
      const plan = planFillToSet(before, target, fresh, flavorImages, SET_CAN_PRICE, FIXED_SET_MIX);
      if (!plan) return false;
      if (JSON.stringify(plan.added) !== JSON.stringify(expected)) {
        toast.error("Der Bestand hat sich geändert. Bitte prüfe die neue Zusammenstellung.");
        return false;
      }
      setItems(plan.items);
      const addedQty = Object.values(plan.added).reduce((s, q) => s + q, 0);
      const product = { id: `fill-${target}`, name: `Auf ${target}er Set aufgefüllt`, price: SET_CAN_PRICE, image: plan.items.find((i) => i.setSize)?.image ?? "" };
      pendingKlaviyoAdd.current = { ...product, qty: addedQty };
      tracker.enqueue({ ...product, qty: addedQty }, hasConsent("marketing"));
      setLastAddedProductId(product.id);
      setAddToCartTimestamp(Date.now());
      fireCelebrationConfetti();
      setIsOpen(true);
      return true;
    } finally {
      fillInFlight.current = false;
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setItems]);

  // ---- Aktion "3 FÜR 2" ----
  const paidCanQty = items
    .filter((i) => SINGLE_CAN_IDS.includes(i.id))
    .reduce((s, i) => s + i.qty, 0);
  // Liegt ein Power Bundle im Warenkorb, gilt die 3-für-2-Aktion NICHT –
  // dann bleiben alle anderen Rabattcodes wie gewohnt nutzbar.
  const bundleInCartQty = items
    .filter((i) => BUNDLE_IDS.includes(i.id))
    .reduce((s, i) => s + i.qty, 0);
  const freeCanEligible = THREE_FOR_TWO_ENABLED && paidCanQty >= 2 && bundleInCartQty === 0;
  freeCanEligibleRef.current = freeCanEligible;
  const freeCanItem = items.find((i) => isFreeCanItem(i.id)) ?? null;
  const freeCanFlavor = freeCanItem ? freeCanFlavorOf(freeCanItem.id) : null;

  const chooseFreeCan = useCallback((flavor: { name: string; image: string }) => {
    if (isSoldOutSingleItem(flavor.name)) return;
    setItems((prev) => [
      ...prev.filter((i) => !isFreeCanItem(i.id)),
      {
        id: `${FREE_CAN_PREFIX}${flavor.name}`,
        name: `${flavor.name} (gratis)`,
        price: 0,
        image: flavor.image,
        qty: 1,
      },
    ]);
  }, []);

  // Gratis-Dose entfernen, sobald die Bedingung (2 bezahlte Dosen) entfällt.
  useEffect(() => {
    if (freeCanEligible || !freeCanItem) return;
    setItems((prev) => prev.filter((i) => !isFreeCanItem(i.id)));
  }, [freeCanEligible, freeCanItem]);


  // Klaviyo "Added to Cart" – mit dem Warenkorb NACH dem Hinzufügen.
  useEffect(() => {
    const added = pendingKlaviyoAdd.current;
    if (!added || addToCartTimestamp === 0) return;
    pendingKlaviyoAdd.current = null;
    void trackHeroEvent("add_to_cart");
    trackPixelAddToCart({
      contentId: variantIdFor(added.id) ?? added.id,
      name: added.name,
      value: Number((added.price * added.qty).toFixed(2)),
      quantity: added.qty,
    });
  }, [addToCartTimestamp, items]);

  const count = items.reduce((sum, i) => sum + i.qty, 0);
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  // Auto-applied codes based on cart state:
  //  - CLOUD10  (10%) on the entire cart when the newsletter discount is unlocked
  // Only ONE code applies. If the user entered a manual code, that wins.
  // Otherwise the highest-percentage auto code wins (no stacking).
  const beforeBlackFriday = useCampaignActive(SALE_START);
  const beforeBlackFridayEnd = useCampaignActive(SALE_END);
  const blackFridayActive = !beforeBlackFriday && beforeBlackFridayEnd;
  const autoCandidates: { code: string; pct: number }[] = [];
  if (blackFridayActive) autoCandidates.push({ code: BLACK_FRIDAY_CODE, pct: 50 });
  if (hasNewsletterDiscount) autoCandidates.push({ code: NEWSLETTER_DISCOUNT_CODE, pct: 10 });
  const bestAuto = autoCandidates.sort((a, b) => b.pct - a.pct)[0];

  let discountCode: string | null = null;
  let activeDiscountPercent = 0;

  if (manualDiscountCode) {
    discountCode = manualDiscountCode;

  } else if (bestAuto) {
    discountCode = bestAuto.code;

  }

  // Sobald 2 bezahlte Einzeldosen im Warenkorb liegen, gilt AUSSCHLIESSLICH
  // die 3-für-2-Aktion. Andere Codes (manuell oder automatisch) werden dann
  // nicht angewendet. Bei nur 1 Dose oder beim Power Bundle bleiben alle
  // anderen aktiven Codes gültig.
  if (freeCanEligible) {
    // Code erst an Shopify schicken, wenn die Gratis-Dose wirklich im
    // Warenkorb liegt – sonst würde er eine bezahlte Dose rabattieren.
    discountCode = freeCanItem ? THREE_FOR_TWO_CODE : null;
    activeDiscountPercent = 0;
  }


  // Never guess discounts while Shopify is pending or unavailable. Local code
  // tables can be stale, and per-unit rounding differs from order allocations.
  const hasNativeBundle = items.some((item) => item.qty > 0 && isFixedBundleItem(item));
  const fixedRule = fixedDiscountRule(discountCode);
  const quoteKey = JSON.stringify([cartFingerprint(items, prioShipping), discountCode, attributionKey]);
  const currentBundleQuote = hasNativeBundle && bundleQuote?.key === quoteKey ? bundleQuote.quote : null;
  // Shopify-Summe enthält auch die automatischen Set-Rabatte.
  const currentKey = JSON.stringify([cartFingerprint(items, prioShipping), discountCode, attributionKey]);
  currentKeyRef.current = currentKey;
  cartFingerprintRef.current = cartFingerprint(items, prioShipping);
  const hasCurrentShopifyResult = !hasNativeBundle && resolvedKey === currentKey && shopifyDiscountedSubtotal !== null;
  const discountCalculatedAtCheckout = Boolean(discountCode) && !currentBundleQuote && !hasCurrentShopifyResult;

  const discountMinimumPending = !currentBundleQuote && Boolean(fixedRule && Math.round(total * 100) < fixedRule.minimumCents);
  const discountedTotal = currentBundleQuote ? currentBundleQuote.subtotal :
    hasCurrentShopifyResult && shopifyDiscountedSubtotal !== null
      ? shopifyDiscountedSubtotal
      : total;
  // Only allocations confirmed for this exact cart/code snapshot.
  // Never derive a percentage from the combined cart savings.
  const discountLines: DiscountLine[] = currentBundleQuote ? currentBundleQuote.discounts : hasCurrentShopifyResult ? shopifyDiscounts
    : [];
  // Shopify may prefer the identical automatic offer over the supplied code.
  // Only suppress the automatic-code warning when Shopify confirms that offer.
  const confirmedBlackFridayAutomatic = !manualDiscountCode && discountCode === BLACK_FRIDAY_CODE &&
    discountLines.some(line => line.kind === "automatic" && line.label.startsWith("BLACK FRIDAY: 50 %") && line.amount > 0);
  const discountUnavailable = Boolean(discountCode && !confirmedBlackFridayAutomatic && (currentBundleQuote ? !currentBundleQuote.applicable : hasCurrentShopifyResult && !shopifyDiscountApplicable));

  const getCheckoutLines = useCallback(() => {
    const prioLine =
      prioShipping && items.length > 0
        ? [{ variantId: VARIANT_GID_BY_ID[PRIO_SHIPPING_ID], quantity: 1 }]
        : [];
    return items
      .filter((item) => !(!isSetCan(item) && isSoldOutSingleItem(item.id)) && !isRetiredSetItem(item))
      .map((i) => {
        // Die Gratis-Dose geht als normale Variante nach Shopify; der
        // Rabattcode zieht den Preis ab. So steht sie auf dem Lieferschein.
        const lookupId = i.flavor ?? (isFreeCanItem(i.id) ? freeCanFlavorOf(i.id) : i.id);
        const variantId = VARIANT_GID_BY_ID[lookupId];
        if (!variantId) {
          console.warn(`No Shopify variant mapped for cart item id "${i.id}"`);
          return null;
        }
        return i.setSize
          ? { variantId, quantity: i.qty, attributes: [{ key: "_set", value: `${i.setSize}er Set` }] }
          : { variantId, quantity: i.qty };
      })
      .filter((l): l is NonNullable<typeof l> => l !== null)
      .concat(prioLine);
  }, [items, prioShipping]);

  // Fire celebration confetti when free-shipping threshold is unlocked.
  const freeShippingUnlocked = items.length > 0 && (discountedTotal >= FREE_SHIPPING_THRESHOLD || hasCheckoutFreeShipping(items));
  const prevFreeShippingRef = useRef(freeShippingUnlocked);
  useEffect(() => {
    if (freeShippingUnlocked && !prevFreeShippingRef.current) {
      fireCelebrationConfetti();
    }
    prevFreeShippingRef.current = freeShippingUnlocked;
  }, [freeShippingUnlocked]);


  // Bundle-Warenkörbe: Permalink synchron aus den aktuellen Items ableiten, damit der
  // href des Kassen-Links nie einer Änderung hinterherhinkt (auch bei Mittelklick/neuem Tab).
  // Aktionen an den Warenkorb binden, den sie erzeugt haben (vollständig inkl. Geschenke und Prio).
  useEffect(() => {
    if (tracker.size === 0) return;
    const lines: KlaviyoCartLine[] = items.map((i) => ({ id: i.id, flavor: i.flavor ?? (isFreeCanItem(i.id) ? freeCanFlavorOf(i.id) : undefined), name: i.name, price: i.price, image: i.image, qty: i.qty }));
    if (prioShipping && items.length > 0) lines.push({ id: PRIO_SHIPPING_ID, name: "Prio-Versand", price: PRIO_SHIPPING_PRICE, image: "", qty: 1 });
    const legacy = getCheckoutLines().some((l) => ONLINE_STORE_BUNDLE_VARIANTS.has(l.variantId));
    tracker.bind(currentKey, { lines, prio: prioShipping }, items.length > 0 && !legacy);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentKey]);

  const bundlePermalink = (() => {
    const lines = getCheckoutLines();
    if (!lines.some((l) => ONLINE_STORE_BUNDLE_VARIANTS.has(l.variantId))) return null;
    return buildOnlineStoreCartPermalink(lines, discountCode);
  })();
  // Für Nicht-Bundle-Warenkörbe nie einen (veralteten) Permalink ausgeben.
  const effectiveCheckoutUrl =
    hasSoldOutSingle || items.length === 0 || unavailableFlavors.length > 0 ? null :
      bundlePermalink ?? (resolvedKey === currentKey && checkoutUrl && !/\/cart\/\d/.test(checkoutUrl) ? checkoutUrl : null);


  useEffect(() => {
    if (items.length === 0 || hasSoldOutSingle) {
      setCheckoutUrl(null);
      setIsCheckingOut(false);
      setShopifyDiscountedSubtotal(null);
      return;
    }

    const lines = getCheckoutLines();
    if (lines.length === 0) {
      setCheckoutUrl(null);
      setIsCheckingOut(false);
      setShopifyDiscountedSubtotal(null);
      return;
    }

    // Bundles (Shopify-Bundles-App) sind nur im Onlineshop kaufbar → Cart-Permalink.
    // Der Link wird synchron beim Rendern abgeleitet (siehe bundlePermalink), nicht hier.
    if (lines.some((l) => ONLINE_STORE_BUNDLE_VARIANTS.has(l.variantId))) {
      // Kein von Shopify bestätigter Warenwert → kein Klaviyo-Event mit erfundenem Wert.
      tracker.fail(currentKey);
      shopifyCartIdRef.current = null;
      setShopifyDiscountedSubtotal(null);
      setCheckoutUrl(null);
      setIsCheckingOut(true);
      let cancelled = false;
      // Quote the exact native bundles, singles and gifts using tokenless Storefront access to Online Store products.
      // Shopify owns every discount rule, including codes created after this deployment.
      void fetchOnlineCartQuote(lines.filter(l => l.variantId !== VARIANT_GID_BY_ID[PRIO_SHIPPING_ID]), discountCode)
        .then(quote => {
          if (!cancelled && currentKeyRef.current === currentKey && quote) setBundleQuote({ key: currentKey, quote });
        })
        .finally(() => {
          if (!cancelled && currentKeyRef.current === currentKey) setIsCheckingOut(false);
        });
      return () => { cancelled = true; };
    }

    let cancelled = false;
    setIsCheckingOut(true);
    setCheckoutUrl(null);

    createShopifyCheckout(lines, discountCode ? [discountCode] : undefined)
      .then((result) => {
        // Tracking hängt nur an GENAU diesem Schlüssel – auch wenn die Antwort inzwischen veraltet ist.
        // Warenwert ohne Prio-Versand stammt aus Shopifys Zeilenkosten (kein fester Abzug).
        const value = result?.merchandiseValue ?? null;
        if (!result || result.quantityMismatch || value === null) {
          tracker.fail(currentKey);
        } else {
          for (const e of tracker.confirm(currentKey, { value, checkoutUrl: result.url }, hasConsent("marketing"))) {
            trackAddedToCart(e.added, e.snapshot.lines, e.confirmed);
          }
        }
        if (cancelled || currentKeyRef.current !== currentKey) return;
        if (result?.quantityMismatch) {
          setCheckoutUrl(null);
          setShopifyDiscountedSubtotal(null);
          toast.error("Eine Sorte ist gerade nicht in der gewünschten Menge lieferbar. Bitte passe deinen Warenkorb an.");
          return;
        }
        if (result) {
          shopifyCartIdRef.current = result.cartId;
          checkoutIdKeyRef.current = currentKey;
          setResolvedKey(currentKey);
          setCheckoutUrl(result.url);
          setShopifyDiscountedSubtotal(result.discountedSubtotal);
          setShopifyDiscounts(result.discounts);
          setShopifyDiscountApplicable(result.discountApplicable);

          // Keep codes selected when a minimum or other condition is unmet.
          // The actual cart response determines applicability; a code may become
          // applicable after changing quantities without having to enter it again.

        } else {
          setCheckoutUrl(null);
          setShopifyDiscountedSubtotal(null);
        }
      })
      .catch((e) => {
        console.error("Checkout preparation error:", e);
        tracker.fail(currentKey);
        if (!cancelled && currentKeyRef.current === currentKey) {
          setCheckoutUrl(null);
          setShopifyDiscountedSubtotal(null);
        }
      })
      .finally(() => {
        if (!cancelled && currentKeyRef.current === currentKey) setIsCheckingOut(false);
      });

    return () => {
      cancelled = true;
    };
  }, [items, hasSoldOutSingle, discountCode, manualDiscountCode, getCheckoutLines, currentKey, prioShipping, tracker, discountMinimumPending, checkoutRetry]);

  const markCheckoutPending = useCallback(() => {
    if (!effectiveCheckoutUrl || checkoutIdKeyRef.current !== currentKey || !shopifyCartIdRef.current) return;
    try { localStorage.setItem(CHECKOUT_PENDING_KEY, JSON.stringify({ version: 1, cartId: shopifyCartIdRef.current, fingerprint: cartFingerprint(items, prioShipping) })); } catch { /* Storage disabled. */ }
  }, [effectiveCheckoutUrl, currentKey, items, prioShipping]);

  const checkout = useCallback(async () => {
    if (hasSoldOutSingle) return;
    if (items.length === 0 || (isCheckingOut && !bundlePermalink)) return;
    const checkoutUrl = effectiveCheckoutUrl;

    const lines = getCheckoutLines();

    if (lines.length === 0) {
      toast.error("Checkout nicht möglich: Produkte sind nicht mit dem Shop verknüpft.");
      return;
    }

    if (!checkoutUrl) {
      setCheckoutRetry(attempt => attempt + 1);
      return;
    }

    // Tab sofort öffnen (sonst blockt der Browser nach dem await).
    // Ohne "noopener": sonst liefert window.open null und der Tab bleibt about:blank.
    const tab = window.open("", "_blank");
    if (tab) tab.opener = null;
    // Einwilligung an Shopify übergeben + Bestand frisch prüfen (keine Kasse mit nicht lieferbaren Sorten).
    const [, fresh, freshBundles] = await Promise.all([syncShopifyConsentWithTimeout(1500), refreshFlavorStock(), refreshOnlineBundles()]);
    if (items.some((i) => i.qty > 0 && onlineBundleByCartId(i.id) && freshBundles?.[i.id] !== "ready")) {
      tab?.close();
      toast.error("Ein Bundle ist gerade nicht lieferbar. Bitte prüfe deinen Warenkorb und die aktuellen Bundles.");
      return;
    }
    const flavorsInCart = items.filter((i) => i.qty > 0 && i.price > 0).map((i) => i.flavor ?? (SINGLE_CAN_IDS.includes(i.id) ? i.id : null)).filter((f): f is string => Boolean(f));
    if (flavorsInCart.length > 0 && (!fresh || flavorsInCart.some((f) => fresh[f]?.available !== true))) {
      tab?.close();
      toast.error(fresh ? "Eine Sorte in deinem Warenkorb ist gerade ausverkauft. Bitte passe deinen Warenkorb an." : "Der aktuelle Bestand konnte nicht geprüft werden. Bitte versuche es gleich noch einmal.");
      return;
    }

    if (currentKeyRef.current !== currentKey) { tab?.close(); return; }
    markCheckoutPending();
    void trackHeroEvent("checkout");
    if (tab) tab.location.href = checkoutUrl;
    else window.open(checkoutUrl, "_blank", "noopener,noreferrer");

  }, [items, hasSoldOutSingle, isCheckingOut, effectiveCheckoutUrl, bundlePermalink, getCheckoutLines, currentKey, markCheckoutPending]);

  // Only clear the cart once the Shopify checkout was actually completed
  // (i.e. the Shopify cart no longer exists or has 0 items). If the user
  // returns without paying, the cart stays intact.
  useEffect(() => {
    let checking = false;
    const handleVisibility = async () => {
      if (document.visibilityState !== "visible") return;
      let pending: { version: number; cartId: string; fingerprint: string };
      try { pending = JSON.parse(localStorage.getItem(CHECKOUT_PENDING_KEY) ?? "null"); } catch { return; }
      if (!pending || pending.version !== 1 || typeof pending.cartId !== "string" || typeof pending.fingerprint !== "string" || checking) return;
      const cartId = pending.cartId;
      // The checkout snapshot is independent of later cart preparations/reloads.
      if (pending.fingerprint !== cartFingerprintRef.current) return;
      checking = true;
      try {
        const completed = await isShopifyCartCompleted(cartId);
        if (completed && pending.fingerprint === cartFingerprintRef.current) {
          localStorage.removeItem(CHECKOUT_PENDING_KEY);
          localStorage.removeItem(CART_STORAGE_KEY);
          shopifyCartIdRef.current = null;
          setItems([]);
          setPrioShipping(false);
          setIsOpen(false);
          setCheckoutUrl(null);
          localStorage.removeItem(DISCOUNT_KEY);
          setHasNewsletterDiscount(false);
          localStorage.removeItem(MANUAL_CODE_KEY);
          setPendingDiscountCode(null);
          setManualDiscountCode(null);
        }
      } finally {
        checking = false;
      }
    };
    void handleVisibility();
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("focus", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("focus", handleVisibility);
    };
  }, []);

  return (
    <CartContext.Provider value={{
      items, count, total, discountedTotal, hasNewsletterDiscount, discountCode,
      activeDiscountPercent, discountLines, discountCalculatedAtCheckout, discountMinimumPending, discountUnavailable, manualDiscountCode, applyManualDiscountCode, clearManualDiscountCode,
      isOpen, openCart, closeCart, addToCart, fillCartToSet, planFill, markCheckoutPending, removeFromCart, updateQty, activateNewsletterDiscount,
      freeCanEligible, freeCanFlavor, chooseFreeCan,
      popupOpen, setPopupOpen, lastAddedProductId, addToCartTimestamp,
      checkout, isCheckingOut, checkoutUrl: effectiveCheckoutUrl, unavailableFlavors,
      prioShipping, setPrioShipping,
    }}>

      {children}
    </CartContext.Provider>
  );
};
