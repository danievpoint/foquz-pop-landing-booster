import { useEffect, useState } from "react";
import { CAMPAIGN, type CampaignPhase } from "./config";

export interface PhaseState {
  phase: CampaignPhase;
  /** Hinweis an der Offer-Box (Weihnachtsfrist oder Vorrat). */
  deliveryNote: string;
  /** Restbestand je Sorte – nur wenn echte Zahlen konfiguriert sind und Phase 2 gilt. */
  stock: { blueberry: number; watermelon: number } | null;
  /** Weihnachtsextra – nur in Phase 1 und nur wenn konfiguriert. */
  xmasExtra: string | null;
}

/** Zum Testen der Phasen in der Vorschau: `?phase=xmas` oder `?phase=clearance`, `?datum=2026-12-18`. */
function previewOverrides(): { phase?: CampaignPhase; now?: number } {
  if (typeof window === "undefined") return {};
  const p = new URLSearchParams(window.location.search);
  const phase = p.get("phase");
  const datum = p.get("datum");
  const now = datum ? Date.parse(`${datum}T12:00:00+01:00`) : NaN;
  return {
    phase: phase === "xmas" || phase === "clearance" ? phase : undefined,
    now: Number.isFinite(now) ? now : undefined,
  };
}

export function resolvePhase(now: number, forced?: CampaignPhase): PhaseState {
  const phase: CampaignPhase =
    forced ?? (CAMPAIGN.phase !== "auto" ? CAMPAIGN.phase : now >= Date.parse(CAMPAIGN.clearanceStart) ? "clearance" : "xmas");
  if (phase === "clearance") {
    const { blueberry, watermelon } = CAMPAIGN.stock;
    return {
      phase,
      deliveryNote: CAMPAIGN.texts.clearance,
      stock: blueberry !== null && watermelon !== null ? { blueberry, watermelon } : null,
      xmasExtra: null,
    };
  }
  return {
    phase,
    deliveryNote: now <= Date.parse(CAMPAIGN.christmasCutoff) ? CAMPAIGN.texts.deliveryBeforeChristmas : CAMPAIGN.texts.deliveryAfterChristmas,
    stock: null,
    xmasExtra: CAMPAIGN.xmasExtra,
  };
}

/** Phase der Kampagne; prüft alle 10 Minuten neu, damit eine offene Seite um Mitternacht umschaltet. */
export function useCampaignPhase(forced?: CampaignPhase): PhaseState {
  const compute = () => {
    const o = previewOverrides();
    return resolvePhase(o.now ?? Date.now(), forced ?? o.phase);
  };
  const [state, setState] = useState(compute);
  useEffect(() => {
    const id = window.setInterval(() => setState(compute()), 10 * 60 * 1000);
    return () => window.clearInterval(id);
  }, [forced]);
  return state;
}
