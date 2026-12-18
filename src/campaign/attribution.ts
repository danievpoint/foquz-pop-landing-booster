import { CONSENT_CHANGE_EVENT, hasConsent } from "@/lib/consent";

/**
 * Herkunft der Kampagnenbesucher bis zur Bestellung festhalten.
 *
 * - Merkt sich, über welche Kampagnenseite (xmas, gaming, listicle_15uhr, listicle_thailand)
 *   und welche Stufe (duo, box, vorrat) gekauft wird, z. B. `xmas_box` oder `gaming_duo`.
 * - Merkt sich die Parameter der Zielseiten-Adresse: `utm_*`, `fbclid`, `tw_*`.
 *
 * Datenschutz: Ohne Einwilligung bleibt alles nur im Arbeitsspeicher der geöffneten Seite
 * (übersteht den Wechsel vom Artikel in den Warenkorb, aber kein Neuladen).
 * Erst mit Einwilligung wird es in den sessionStorage geschrieben.
 * `fbclid` und `tw_*` sind Klick-Kennungen und gehen nur mit Marketing-Einwilligung mit.
 * Die Zustimmungslogik selbst wird nicht verändert.
 */

export type CampaignPage = "xmas" | "januar" | "gaming" | "listicle_15uhr" | "listicle_thailand";

export const CAMPAIGN_ATTRIBUTION_CHANGE = "foquz-campaign-attribution-change";
const STORAGE_KEY = "foquz_campaign_attribution_v1";

interface Attribution {
  page: CampaignPage | null;
  tier: string | null;
  params: Record<string, string>;
}

let memory: Attribution = { page: null, tier: null, params: {} };
let restored = false;

const isClickId = (key: string) => key === "fbclid" || key.startsWith("tw_");
const isTracked = (key: string) => key.startsWith("utm_") || isClickId(key);
const allowedToStore = () => hasConsent("analytics") || hasConsent("marketing");

function persist() {
  if (!allowedToStore()) return;
  try {
    const params = Object.fromEntries(Object.entries(memory.params).filter(([k]) => !isClickId(k) || hasConsent("marketing")));
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...memory, params }));
  } catch { /* Storage blockiert */ }
}

function restore() {
  if (restored || typeof window === "undefined") return;
  restored = true;
  try {
    const raw = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? "null");
    if (raw && typeof raw === "object") {
      memory = {
        page: typeof raw.page === "string" ? raw.page : null,
        tier: typeof raw.tier === "string" ? raw.tier : null,
        params: raw.params && typeof raw.params === "object" ? raw.params : {},
      };
    }
  } catch { /* kaputt oder blockiert */ }
  window.addEventListener(CONSENT_CHANGE_EVENT, () => {
    persist();
    if (!allowedToStore()) { try { window.sessionStorage.removeItem(STORAGE_KEY); } catch { /* egal */ } }
    window.dispatchEvent(new Event(CAMPAIGN_ATTRIBUTION_CHANGE));
  });
}

function notify() {
  persist();
  window.dispatchEvent(new Event(CAMPAIGN_ATTRIBUTION_CHANGE));
}

/** Beim Öffnen einer Kampagnenseite aufrufen. Neue Adress-Parameter ersetzen die alten. */
export function captureCampaignLanding(page: CampaignPage, search: string) {
  restore();
  const incoming: Record<string, string> = {};
  new URLSearchParams(search).forEach((value, key) => {
    const k = key.toLowerCase();
    if (isTracked(k) && value) incoming[k] = value.slice(0, 200);
  });
  memory = {
    page,
    tier: memory.page === page ? memory.tier : null,
    params: Object.keys(incoming).length > 0 ? incoming : memory.params,
  };
  notify();
}

/** Beim Klick auf einen Kaufbutton: Seite + Stufe festhalten. */
export function setCampaignTier(page: CampaignPage, tierSlug: string) {
  restore();
  memory = { ...memory, page, tier: tierSlug };
  notify();
}

/** Kurzname für Seite + Stufe, z. B. `xmas_box`. */
export function campaignSource(): string | null {
  restore();
  if (!memory.page) return null;
  return memory.tier ? `${memory.page}_${memory.tier}` : memory.page;
}

/** Bestell-Attribute für Shopify (erscheinen in der Bestellung unter „Zusätzliche Details“). */
export function campaignOrderAttributes(): Array<{ key: string; value: string }> {
  restore();
  if (!memory.page) return [];
  const out = [{ key: "foquz_lp", value: campaignSource()! }];
  for (const [k, v] of Object.entries(memory.params)) {
    if (isClickId(k) && !hasConsent("marketing")) continue;
    out.push({ key: k, value: v });
  }
  return out;
}

/** UTM-Parameter für die Checkout-Adresse (Shopify ordnet die Bestellung damit der Kampagne zu). */
export function campaignUtmParams(): Array<[string, string]> {
  restore();
  return Object.entries(memory.params).filter(([k]) => k.startsWith("utm_"));
}

/** Nur für Tests. */
export function __resetCampaignAttribution() {
  memory = { page: null, tier: null, params: {} };
  restored = false;
}
