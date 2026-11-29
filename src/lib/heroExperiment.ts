import { CONSENT_CHANGE_EVENT, hasConsent } from "./consent";

export const HERO_EXPERIMENT = "xmas-hero-2026-v1";
export const HERO_STORAGE = "foquz_hero_xmas_v1";
export const HERO_CHANGE = "foquz-hero-attribution-change";
export type HeroVariant = "A" | "B";
type HeroEvent = "exposure" | "hero_click" | "add_to_cart" | "checkout";
type Assignment = { variant: HeroVariant; id: string; created: number; exposed: boolean; device: string };
const TTL = 30 * 86400000;
const validVariant = (v: unknown): v is HeroVariant => v === "A" || v === "B";
let assignment: Assignment | undefined;
let preview = false;
let initialized = false;
const sent = new Set<string>();
const pending = new Set<string>();
let exposurePending: Promise<void> | undefined;

function initialize() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  const forced = new URLSearchParams(window.location.search).get("hero_preview");
  preview = validVariant(forced);
  if (hasConsent("analytics") && !preview) {
    try {
      const saved = JSON.parse(localStorage.getItem(HERO_STORAGE) || "null");
      if (saved && validVariant(saved.variant) && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(saved.id) && typeof saved.exposed === "boolean" &&
          Date.now() >= saved.created && Date.now() - saved.created < TTL && ["mobile", "desktop"].includes(saved.device)) assignment = saved;
    } catch { /* blocked storage: remain in memory */ }
  }
  if (!assignment) {
    const random = crypto.getRandomValues(new Uint8Array(1))[0];
    assignment = { variant: validVariant(forced) ? forced : random % 2 === 0 ? "A" : "B", id: crypto.randomUUID(), created: Date.now(), exposed: false, device: window.matchMedia("(min-width: 768px)").matches ? "desktop" : "mobile" };
  }
  window.addEventListener(CONSENT_CHANGE_EVENT, () => {
    if (!hasConsent("analytics")) {
      try { localStorage.removeItem(HERO_STORAGE); } catch { /* blocked storage */ }
      if (assignment) assignment = { ...assignment, id: crypto.randomUUID(), created: Date.now(), exposed: false };
      sent.clear();
    }
    window.dispatchEvent(new Event(HERO_CHANGE));
  });
}

export function heroVariant(): HeroVariant { initialize(); return assignment?.variant ?? "A"; }
export function christmasHeroImages(variant = heroVariant()) {
  const name = variant === "A" ? "gift" : "santa";
  return { desktop: `/images/hero/xmas-${name}-desktop.png`, mobile: `/images/hero/xmas-${name}-mobile.png` };
}
function measurable() {
  return !preview && hasConsent("analytics") && ["www.foquz.de", "foquz.de"].includes(window.location.hostname);
}
export async function trackHeroEvent(event: HeroEvent) {
  initialize();
  if (!assignment || !measurable()) return;
  if (event === "exposure") {
    if (!exposurePending) exposurePending = recordHeroEvent(event).finally(() => { exposurePending = undefined; });
    return exposurePending;
  }
  // A fast click must not race the exposure acknowledgement.
  const participant = assignment.id;
  await exposurePending;
  if (assignment?.id !== participant) return;
  return recordHeroEvent(event);
}

async function recordHeroEvent(event: HeroEvent) {
  initialize();
  if (!assignment || !measurable() || (event !== "exposure" && !assignment.exposed)) return;
  const snapshot = assignment;
  const key = `${snapshot.id}:${event}`;
  if (sent.has(key) || pending.has(key)) return;
  pending.add(key);
  try {
    const { supabase } = await import("@/integrations/supabase/client");
    if (!measurable() || assignment !== snapshot) return;
    const { error } = await supabase.rpc("record_hero_event", {
      p_participant: snapshot.id, p_variant: snapshot.variant, p_event: event, p_device: snapshot.device,
    });
    if (error || !measurable() || assignment !== snapshot) return;
    sent.add(key);
    if (event === "exposure") {
      snapshot.exposed = true;
      try { localStorage.setItem(HERO_STORAGE, JSON.stringify(snapshot)); } catch { /* still tracks this page only */ }
      window.dispatchEvent(new Event(HERO_CHANGE));
    }
  } catch { /* measurement must never block shopping */ }
  finally { pending.delete(key); }
}

export function heroOrderAttributes(): Array<{ key: string; value: string }> {
  initialize();
  if (!assignment?.exposed || !measurable()) return [];
  return [
    { key: "foquz_experiment", value: HERO_EXPERIMENT },
    { key: "foquz_hero_variant", value: assignment.variant },
    { key: "foquz_hero_participant", value: assignment.id },
  ];
}
