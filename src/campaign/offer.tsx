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

const Ctx = createContext<OfferContext | null>(null);

export const useOffer = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useOffer außerhalb von <OfferProvider>");
  return ctx;
};

/** Gemeinsamer Zustand aller Offer-Boxen und des Kaufbalkens einer Seite. */
export const OfferProvider = ({ page, children }: { page: CampaignPage; children: ReactNode }) => {
  const location = useLocation();
  const phase = useCampaignPhase();
  const [selected, setSelected] = useState<TierKey>(CAMPAIGN.defaultTier);
  const { addToCart } = useCart();

  useEffect(() => {
    captureCampaignLanding(page, location.search);
  }, [page, location.search]);

  const tierName = useCallback((t: CampaignTier) => t.name[phase.phase], [phase.phase]);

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
        name: `${t.name[phase.phase]} (${t.blueberry}× Blueberry Flow + ${t.watermelon}× Watermelon Flex)`,
        price: t.price,
        image: t.image,
      });
    },
    [selected, page, phase.phase, addToCart],
  );

  const value = useMemo(() => ({ page, phase, selected, setSelected, tierName, buy }), [page, phase, selected, tierName, buy]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};
