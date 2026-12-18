import { lazy, Suspense } from "react";
const FruitPunch = lazy(() => import("./pages/FixedBundlePage").then((m) => ({ default: m.FruitPunch })));
const FreshFlash = lazy(() => import("./pages/FixedBundlePage").then((m) => ({ default: m.FreshFlash })));
const FamilyFirst = lazy(() => import("./pages/FixedBundlePage").then((m) => ({ default: m.FamilyFirst })));
const PeachParty = lazy(() => import("./pages/PeachParty"));
const ThaiStyle = lazy(() => import("./pages/ThaiStyle"));
const LemonBreezy = lazy(() => import("./pages/LemonBreezy"));
const WatermelonFlex = lazy(() => import("./pages/WatermelonFlex"));
const BlueberryFlow = lazy(() => import("./pages/BlueberryFlow"));
// Kampagnenseiten Dez. 2026 (nicht verlinkt, noindex) – siehe src/campaign/config.ts
const XmasOfferPage = lazy(() => import("./campaign/pages/CampaignRoutes").then((m) => ({ default: m.XmasOfferPage })));
const JanuarOfferPage = lazy(() => import("./campaign/pages/CampaignRoutes").then((m) => ({ default: m.JanuarOfferPage })));
const GamingOfferPage = lazy(() => import("./campaign/pages/CampaignRoutes").then((m) => ({ default: m.GamingOfferPage })));
const Listicle15UhrPage = lazy(() => import("./campaign/pages/CampaignRoutes").then((m) => ({ default: m.Listicle15UhrPage })));
const ListicleThailandPage = lazy(() => import("./campaign/pages/CampaignRoutes").then((m) => ({ default: m.ListicleThailandPage })));
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import PullToRefresh from "@/components/PullToRefresh";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { CartProvider } from "@/contexts/CartContext";
import Index from "./pages/Index";
const Datenschutz = lazy(() => import("./pages/Datenschutz"));
const Impressum = lazy(() => import("./pages/Impressum"));

const UeberUns = lazy(() => import("./pages/UeberUns"));
const DasIstDrin = lazy(() => import("./pages/DasIstDrin"));
const AGB = lazy(() => import("./pages/AGB"));
const Widerrufsbelehrung = lazy(() => import("./pages/Widerrufsbelehrung"));
const VertragWiderrufen = lazy(() => import("./pages/VertragWiderrufen"));
const Garantie = lazy(() => import("./pages/Garantie"));
const Versandbedingungen = lazy(() => import("./pages/Versandbedingungen"));
const B2BAnfragen = lazy(() => import("./pages/B2BAnfragen"));
const Anleitung = lazy(() => import("./pages/Anleitung"));
const HelpCenter = lazy(() => import("./pages/HelpCenter"));
const Faq = lazy(() => import("./pages/Faq"));
const FlavorFinder = lazy(() => import("./pages/FlavorFinder"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));

import ScrollToHash from "./components/ScrollToHash";
import GlobalMarquee from "./components/GlobalMarquee";
import AnalyticsTracker from "./components/AnalyticsTracker";
import KlaviyoNewsletterBridge from "./components/KlaviyoNewsletterBridge";
import CookieBanner from "./components/CookieBanner";
const Auth = lazy(() => import("./pages/Auth"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const DiscountRedirect = lazy(() => import("./pages/DiscountRedirect"));
const ShopifyRedirectRoute = lazy(() => import("./pages/ShopifyRedirectRoute"));
const NewsletterConfirmed = lazy(() => import("./pages/NewsletterConfirmed"));
const Unsubscribe = lazy(() => import("./pages/Unsubscribe"));



const queryClient = new QueryClient();

// Load the remaining pages quietly in the background once the current page is idle,
// so navigating never shows an empty screen.
if (typeof window !== "undefined") {
  const prefetch = () => {
    [
      () => import("./pages/PeachParty"), () => import("./pages/ThaiStyle"), () => import("./pages/LemonBreezy"),
      () => import("./pages/WatermelonFlex"), () => import("./pages/BlueberryFlow"), () => import("./pages/FixedBundlePage"),
      () => import("./pages/Faq"),
      () => import("./pages/ProductDetail"),
    ].forEach((f) => f().catch(() => undefined));
  };
  window.addEventListener("load", () => setTimeout(() => ("requestIdleCallback" in window ? (window as any).requestIdleCallback(prefetch) : prefetch()), 3000));
}

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <KlaviyoNewsletterBridge />
          
          <PullToRefresh>
            <BrowserRouter>
                <ScrollToHash />
                <AnalyticsTracker />
                <GlobalMarquee />
                <CookieBanner />
              <Suspense fallback={null}>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/discount/:code" element={<DiscountRedirect />} />

                <Route path="/auth" element={<Auth />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/datenschutz" element={<Datenschutz />} />
                <Route path="/impressum" element={<Impressum />} />
                <Route path="/ueber-uns" element={<UeberUns />} />
                <Route path="/das-ist-drin" element={<DasIstDrin />} />
                <Route path="/agb" element={<AGB />} />
                <Route path="/widerrufsbelehrung" element={<Widerrufsbelehrung />} />
                <Route path="/vertrag-widerrufen" element={<VertragWiderrufen />} />
                <Route path="/garantie" element={<Garantie />} />
                <Route path="/versandbedingungen" element={<Versandbedingungen />} />
                <Route path="/b2b-anfragen" element={<B2BAnfragen />} />
                <Route path="/anleitung" element={<Anleitung />} />
                <Route path="/hilfe" element={<HelpCenter />} />
                <Route path="/faq" element={<Faq />} />
                <Route path="/sortenberater" element={<FlavorFinder />} />
                <Route path="/xmas" element={<XmasOfferPage />} />
                <Route path="/januar" element={<JanuarOfferPage />} />
                <Route path="/gaming" element={<GamingOfferPage />} />
                <Route path="/magazin/15-uhr-tief" element={<Listicle15UhrPage />} />
                <Route path="/magazin/thailand" element={<ListicleThailandPage />} />
                <Route path="/produkt/peach-party" element={<PeachParty />} />
                <Route path="/produkte/peach-party" element={<PeachParty />} />
                <Route path="/produkt/thai-style" element={<ThaiStyle />} />
                <Route path="/produkte/thai-style" element={<ThaiStyle />} />
                <Route path="/produkt/lemon-breezy" element={<LemonBreezy />} />
                <Route path="/produkte/lemon-breezy" element={<LemonBreezy />} />
                <Route path="/produkt/watermelon-flex" element={<WatermelonFlex />} />
                <Route path="/produkte/watermelon-flex" element={<WatermelonFlex />} />
                <Route path="/produkt/blueberry-flow" element={<BlueberryFlow />} />
                <Route path="/produkte/blueberry-flow" element={<BlueberryFlow />} />
                <Route path="/produkt/classic-starter" element={<FruitPunch />} />
                <Route path="/produkt/classic-squad" element={<FreshFlash />} />
                <Route path="/produkt/classic-vorrat" element={<FamilyFirst />} />
                <Route path="/produkt/double-punch" element={<FruitPunch />} />
                <Route path="/produkt/fruit-punch" element={<Navigate to="/produkt/double-punch" replace />} />
                <Route path="/produkt/six-pack-splash" element={<FreshFlash />} />
                <Route path="/produkt/fresh-flash" element={<Navigate to="/produkt/six-pack-splash" replace />} />
                <Route path="/produkt/melonberry-fruit-bash" element={<FamilyFirst />} />
                <Route path="/produkt/family-first" element={<Navigate to="/produkt/melonberry-fruit-bash" replace />} />
                <Route path="/produkt/zehner-bundle" element={<Navigate to="/produkt/melonberry-fruit-bash" replace />} />
                <Route path="/produkt/vorrats-bundle" element={<Navigate to="/produkt/melonberry-fruit-bash" replace />} />
                <Route path="/produkt/10er-crew-bundle" element={<Navigate to="/produkt/melonberry-fruit-bash" replace />} />
                <Route path="/produkt/10er-vorrats-bundle" element={<Navigate to="/produkt/melonberry-fruit-bash" replace />} />
                <Route path="/produkte/zehner-bundle" element={<Navigate to="/produkt/melonberry-fruit-bash" replace />} />
                <Route path="/produkte/vorrats-bundle" element={<Navigate to="/produkt/melonberry-fruit-bash" replace />} />
                <Route path="/produkte/10er-crew-bundle" element={<Navigate to="/produkt/melonberry-fruit-bash" replace />} />
                <Route path="/produkte/10er-vorrats-bundle" element={<Navigate to="/produkt/melonberry-fruit-bash" replace />} />
                <Route path="/produkt/squad-bundle" element={<Navigate to="/produkt/six-pack-splash" replace />} />
                <Route path="/produkte/squad-bundle" element={<Navigate to="/produkt/six-pack-splash" replace />} />
                <Route path="/produkt/5er-squad-bundle" element={<Navigate to="/produkt/six-pack-splash" replace />} />
                <Route path="/produkte/5er-squad-bundle" element={<Navigate to="/produkt/six-pack-splash" replace />} />
                <Route path="/produkt/starter-bundle" element={<Navigate to="/produkt/double-punch" replace />} />
                <Route path="/produkte/starter-bundle" element={<Navigate to="/produkt/double-punch" replace />} />
                <Route path="/produkt/:handle" element={<ProductDetail />} />
                
                <Route path="/newsletter-bestaetigt" element={<NewsletterConfirmed />} />
                <Route path="/unsubscribe" element={<Unsubscribe />} />
                <Route path="*" element={<ShopifyRedirectRoute />} />
              </Routes>
              </Suspense>
            </BrowserRouter>
          </PullToRefresh>
        </TooltipProvider>
      </CartProvider>
    </QueryClientProvider>
  );
};

export default App;
