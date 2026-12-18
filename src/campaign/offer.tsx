import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "sonner";
import { useCart } from "@/contexts/CartContext";
import { CAMPAIGN, tierByKey, tierIsOrderable, type CampaignTier, type TierKey } from "./config";
import { useCampaignPhase, type PhaseState } from "./phase";
import { captureCampaignLanding, setCampaignTier, type CampaignPage } from "./attribution";

interface OfferContext {
  page: CampaignPage;
  phase: PhaseState;
  selected: TierKey;
  setSelected: (key: TierKey) => void;
  tierName: (t: CampaignTier) => string;
  buy: (key?: TierKey) => void;
}

interface OfferProviderProps {
  page: CampaignPage;
  children: ReactNode;
  forcedPhase?: PhaseState["phase"];
  tierNames?: Partial<Record<TierKey, string>>;
}

const Ctx = createContext<OfferContext | null>(null);

export const useOffer = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useOffer außerhalb von <OfferProvider>");
  return ctx;
};

/** Gemeinsamer Zustand aller Offer-Boxen und des Kaufbalkens einer Seite. */
export const OfferProvider = ({ page, children, forcedPhase, tierNames }: OfferProviderProps) => {
  const location = useLocation();
  const phase = useCampaignPhase(forcedPhase);
  const [selected, setSelected] = useState<TierKey>(CAMPAIGN.defaultTier);
  const { addToCart } = useCart();

  useEffect(() => {
    captureCampaignLanding(page, location.search);
  }, [page, location.search]);

  const tierName = useCallback((t: CampaignTier) => tierNames?.[t.key] ?? t.name[phase.phase], [tierNames, phase.phase]);

  const buy = useCallback(
    (key: TierKey = selected) => {
      const t = tierByKey(key);
      if (!tierIsOrderable(t)) {
        toast.error("Dieses Angebot ist gleich bestellbar. Bitte versuche es in Kürze noch einmal.");
        return;
      }
      setCampaignTier(page, t.slug);
      addToCart(1, {
        id: t.cartId,
        name: `${tierName(t)} (${t.blueberry}× Blueberry Flow + ${t.watermelon}× Watermelon Flex)`,
        price: t.price,
        image: t.image,
      });
    },
    [selected, page, tierName, addToCart],
  );

  const value = useMemo(() => ({ page, phase, selected, setSelected, tierName, buy }), [page, phase, selected, tierName, buy]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};
