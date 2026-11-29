import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { scrollToSection } from "@/lib/scrollToSection";
import "./HeroSection.css";
import { useActiveBundles } from "@/lib/setMix";

import { christmasHeroImages, heroVariant, trackHeroEvent } from "@/lib/heroExperiment";
import { CONSENT_CHANGE_EVENT } from "@/lib/consent";
const { desktop: heroBgDesktop, mobile: heroBgMobile } = christmasHeroImages();

// Only fetch the hero image that matches the current screen (not both).
const heroImagePromise: Promise<void> =
  typeof window === "undefined" || (location.pathname !== "/" && location.pathname !== "")
    ? Promise.resolve()
    : new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => resolve();
        img.onerror = () => resolve();
        img.src = window.matchMedia("(min-width: 768px)").matches ? heroBgDesktop : heroBgMobile;
      });

// Wait for web fonts (Barlow / Bangers) so we never flash a fallback font (FOUT).
const heroFontsPromise: Promise<unknown> =
  typeof document !== "undefined" && "fonts" in document
    ? Promise.all([
        document.fonts.load("400 1em Barlow"),
        document.fonts.load("600 1em Barlow"),
        document.fonts.load("700 1em Barlow"),
        document.fonts.load("800 1em Barlow"),
        document.fonts.load("900 1em Barlow"),
        document.fonts.load("400 1em Bangers"),
        document.fonts.ready,
      ]).catch(() => undefined)
    : Promise.resolve();

export const heroReadyPromise = Promise.all([heroImagePromise, heroFontsPromise]);

export const useHeroReady = () => {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    heroReadyPromise.then(() => {
      setReady(true);
      // Tells the preload screen in index.html that the hero can be shown.
      requestAnimationFrame(() => window.dispatchEvent(new Event("foquz:hero-ready")));
    });
  }, []);
  return ready;
};

const HeroSection = () => {
  const variant = heroVariant();
  const { desktop: heroBgDesktop, mobile: heroBgMobile } = christmasHeroImages(variant);
  const featuredBundle = useActiveBundles()[1];
  const ready = useHeroReady();
  const heroRef = useRef<HTMLElement>(null);
  const artRef = useRef<HTMLImageElement>(null);
  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    if (artRef.current?.complete && artRef.current.naturalWidth > 0) setImageLoaded(true);
  }, []);
  useEffect(() => {
    if (!ready || !imageLoaded || !heroRef.current) return;
    let visible = false;
    const record = () => { if (visible) void trackHeroEvent("exposure"); };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.25;
      record();
    }, { threshold: [0, 0.25] });
    observer.observe(heroRef.current);
    window.addEventListener(CONSENT_CHANGE_EVENT, record);
    window.addEventListener("focus", record);
    return () => {
      observer.disconnect();
      window.removeEventListener(CONSENT_CHANGE_EVENT, record);
      window.removeEventListener("focus", record);
    };
  }, [ready, imageLoaded]);

  useEffect(() => {
    const navbar = document.getElementById("site-navbar");
    const hero = heroRef.current;
    if (!navbar || !hero) return;
    // The marquee already reserves its own space above the hero.
    // Follow the real navbar height, including font loading and browser zoom.
    const updateOffset = () => hero.style.setProperty("--hero-nav-height", `${navbar.getBoundingClientRect().height}px`);
    updateOffset();
    const observer = new ResizeObserver(updateOffset);
    observer.observe(navbar);
    return () => observer.disconnect();
  }, []);

  return (
    <section data-hero-variant={variant} ref={heroRef} className="foquz-hero bg-background" aria-label="FOQUZ Riechdosen">
      <div className="foquz-hero-scene" style={{ opacity: ready ? 1 : 0 }}>
        {/* One composed scene keeps the products, background and clouds in proportion. */}
        <picture>
          <source media="(min-width: 768px)" srcSet={heroBgDesktop} />
          <img ref={artRef} onLoad={() => setImageLoaded(true)} className="foquz-hero-art" src={heroBgMobile} width="390" height="800"
            alt="FOQUZ Riechdosen: Watermelon Flex, Blueberry Flow, Thai Style, Lemon Breezy und Peach Party"
            loading="eager" fetchPriority="high" decoding="async" />
        </picture>
        <div className="foquz-hero-copy">
          <p className="foquz-hero-shipping-mobile"><strong>Versandkostenfrei</strong> ab 29€ nach DE &amp; AT</p>
          <h1 className="foquz-hero-title text-primary-foreground text-pop">
            <span>KURZ RIECHEN.</span>
            <span className="text-secondary">AB AUF WOLKE 7.</span>
          </h1>
          <p className="foquz-hero-subtitle text-primary-foreground">
            Deine Riechdose für den Frischemoment mit<br />echten Kräutern &amp; Menthol.
          </p>
          <div className="foquz-hero-actions">
            <Link onClick={() => void trackHeroEvent("hero_click")} to={`/produkt/${featuredBundle.handle}`}
              className="comic-btn bg-secondary text-secondary-foreground">{featuredBundle.name} ANSEHEN</Link>
            <a href="#sorten" onClick={(e) => { e.preventDefault(); void trackHeroEvent("hero_click"); scrollToSection("#sorten"); }}
              className="comic-btn bg-card text-foreground">EINZELN KAUFEN</a>
          </div>
          <p className="foquz-hero-shipping-desktop"><strong>Versandkostenfrei</strong> ab 29€ nach DE &amp; AT</p>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
