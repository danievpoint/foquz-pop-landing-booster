import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { CAMPAIGN } from "../config";
import CampaignProductPage from "./CampaignProductPage";
import ListiclePage from "./ListiclePage";
import { GAMING_PRODUCT, JANUAR_PRODUCT, XMAS_PRODUCT } from "./productContent";
import { LISTICLE_15UHR, LISTICLE_THAILAND } from "./listicleContent";

/**
 * Entwurfs-Sperre: Solange eine Seite in CAMPAIGN.published auf `false` steht,
 * ist sie nur mit `?vorschau=1` sichtbar; sonst geht es auf die Startseite.
 */
const DraftGate = ({ published, children }: { published: boolean; children: ReactNode }) => {
  const { search } = useLocation();
  if (!published && new URLSearchParams(search).get("vorschau") !== "1") return <Navigate to="/" replace />;
  return <>{children}</>;
};

/** Seite A: foquz.de/xmas */
export const XmasOfferPage = () => (
  <DraftGate published={CAMPAIGN.published.xmas}>
    <CampaignProductPage content={XMAS_PRODUCT} />
  </DraftGate>
);
/** Januar-Angebote ohne Weihnachtsbezüge: foquz.de/januar */
export const JanuarOfferPage = () => (
  <DraftGate published={CAMPAIGN.published.januar}>
    <CampaignProductPage content={JANUAR_PRODUCT} />
  </DraftGate>
);
/** Seite B: foquz.de/gaming */
export const GamingOfferPage = () => (
  <DraftGate published={CAMPAIGN.published.gaming}>
    <CampaignProductPage content={GAMING_PRODUCT} />
  </DraftGate>
);
/** Seite C: foquz.de/magazin/15-uhr-tief */
export const Listicle15UhrPage = () => (
  <DraftGate published={CAMPAIGN.published.listicle15Uhr}>
    <ListiclePage content={LISTICLE_15UHR} />
  </DraftGate>
);
/** Seite D: foquz.de/magazin/thailand */
export const ListicleThailandPage = () => (
  <DraftGate published={CAMPAIGN.published.thailand}>
    <ListiclePage content={LISTICLE_THAILAND} />
  </DraftGate>
);
