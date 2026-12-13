import { useEffect, useRef, useState } from "react";
import { type Product } from "@/data/products";
import { useProductPage } from "@/hooks/useProductPage";
import { fetchProductGalleryImages, shopifyImageSrcSet, shopifyImageUrl, type ShopifyImage } from "@/lib/shopify";
import SeoHead from "@/components/SeoHead";
import AutoVideo from "@/components/AutoVideo";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

const price = (value: number) => value.toFixed(2).replace(".", ",");

type Shop = ReturnType<typeof useProductPage>;

export function ProductPageMeta({ shop }: { shop: Shop }) {
  const { product, isAvailable } = shop;
  const availability = isAvailable(product.name);
  const url = `https://www.foquz.de/produkt/${product.handle}`;
  return <SeoHead title={`${product.name} – FOQUZ Riechdose`} description={product.desc.replace(/\n/g, " ")} path={`/produkt/${product.handle}`} type="product" image={product.image}
    jsonLd={{ "@context": "https://schema.org", "@type": "Product", name: product.name, description: product.desc, image: new URL(product.image, "https://www.foquz.de").href, brand: { "@type": "Brand", name: "FOQUZ" }, ...(product.checkoutReady === false ? {} : { offers: { "@type": "Offer", url, priceCurrency: "EUR", price: product.numericPrice, ...(availability === null ? {} : { availability: `https://schema.org/${availability ? "InStock" : "OutOfStock"}` }) } }) }} />;
}

export function ProductPageMedia({ product, includeProductImage = false, maxImages = 3, setImage }: { product: Product; includeProductImage?: boolean; maxImages?: number; setImage?: { url: string; altText: string } | null }) {
  const [images, setImages] = useState<ShopifyImage[]>([]);
  const [play, setPlay] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [imageRatios, setImageRatios] = useState<Record<string, number>>({});
  const videoRef = useRef<HTMLDivElement | null>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number>();
  const baseImages = (includeProductImage
    ? [{ url: product.image, altText: product.name }, ...images.filter((image) => image.url !== product.image)]
    : images).slice(0, maxImages);
  // Gewähltes Set (Starter/Squad/Vorrats) als erstes Bild, Sortenbilder bleiben als Folien/Thumbnails.
  const galleryImages = setImage ? [setImage, ...baseImages] : baseImages;
  const slideOffset = product.video ? 1 : 0;
  const slideCount = galleryImages.length + slideOffset;
  const activeImage = activeIndex >= slideOffset ? galleryImages[activeIndex - slideOffset] : undefined;
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [galleryHeight, setGalleryHeight] = useState<number>();
  useEffect(() => {
    const el = slideRefs.current[activeIndex];
    if (!el) return;
    const measure = () => setGalleryHeight(el.offsetHeight || undefined);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [activeIndex, galleryImages.length, imageRatios]);
  const managedGallery = setImage !== undefined;
  const setImageUrl = setImage?.url;
  useEffect(() => {
    let active = true;
    const initialIndex = managedGallery ? slideOffset : 0;
    const scrollToInitial = () => {
      const gallery = galleryRef.current;
      gallery?.scrollTo({ left: initialIndex * (gallery?.clientWidth ?? 0) });
    };
    setActiveIndex(initialIndex);
    scrollToInitial();
    fetchProductGalleryImages(product.handle).then((result) => {
      if (!active) return;
      setImages(result);
      setActiveIndex(initialIndex);
      scrollToInitial();
    }).catch(() => {});
    return () => { active = false; };
  }, [product.handle, slideOffset, managedGallery]);
  useEffect(() => {
    if (!managedGallery) return;
    const gallery = galleryRef.current;
    setActiveIndex(slideOffset);
    gallery?.scrollTo({ left: slideOffset * (gallery?.clientWidth ?? 0) });
  }, [setImageUrl, slideOffset, managedGallery]);
  useEffect(() => {
    if (!videoRef.current) return;
    // Sofort starten, sobald ein nennenswerter Teil sichtbar ist (z. B. direkt
    // nach dem Seitenaufruf), nicht erst bei vollstaendiger Sichtbarkeit.
    setPlay(true);
    const observer = new IntersectionObserver(([entry]) => setPlay(entry.intersectionRatio >= 0.25), { threshold: [0, 0.25, 0.6, 1] });
    observer.observe(videoRef.current);
    return () => { observer.disconnect(); setPlay(false); };
  }, []);
  useEffect(() => () => {
    if (frameRef.current !== undefined) window.cancelAnimationFrame(frameRef.current);
  }, []);
  const updateActiveIndex = () => {
    if (frameRef.current !== undefined) window.cancelAnimationFrame(frameRef.current);
    frameRef.current = window.requestAnimationFrame(() => {
      const gallery = galleryRef.current;
      if (!gallery || gallery.clientWidth === 0) return;
      setActiveIndex(Math.max(0, Math.min(slideCount - 1, Math.round(gallery.scrollLeft / gallery.clientWidth))));
    });
  };
  const scrollToSlide = (index: number) => {
    const gallery = galleryRef.current;
    if (!gallery) return;
    gallery.scrollTo({ left: index * gallery.clientWidth, behavior: "smooth" });
    setActiveIndex(index);
  };
  if (!product.video && galleryImages.length === 0) return null;
  return <div className="mt-3">
    <div ref={galleryRef} onScroll={updateActiveIndex} style={{ height: galleryHeight }} className="flex w-full snap-x snap-mandatory items-start overflow-x-auto overflow-y-hidden transition-[height] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {product.video && <div ref={(el) => { videoRef.current = el; slideRefs.current[0] = el; }} className="w-full flex-none basis-full snap-center"><div className="box-border overflow-hidden rounded-xl border-2 border-black"><AutoVideo src={product.video} poster={product.videoPoster} play={play && activeIndex === 0} className="block aspect-square w-full object-cover pointer-events-none" /></div></div>}
      {galleryImages.map((img, index) => {
        const isSet = setImage != null && index === 0;
        return (
          <div key={isSet ? "set-image" : img.url} ref={(el) => { slideRefs.current[index + slideOffset] = el; }} className="w-full flex-none basis-full snap-center">
            <div className="box-border overflow-hidden rounded-xl border-2 border-black"><img src={isSet ? img.url : shopifyImageUrl(img.url, 900)} srcSet={isSet ? undefined : shopifyImageSrcSet(img.url, [480, 640, 900, 1200])} sizes={isSet ? undefined : "(max-width: 1024px) 100vw, 50vw"} alt={img.altText || `${product.name} Produktbild ${index + 1}`} loading={index === 0 ? "eager" : "lazy"} decoding="async" onLoad={(event) => {
              const { naturalWidth, naturalHeight } = event.currentTarget;
              if (naturalWidth > 0 && naturalHeight > 0) {
                const framedRatio = naturalWidth / naturalHeight;
                setImageRatios((current) => current[img.url] === framedRatio ? current : { ...current, [img.url]: framedRatio });
              }
            }} className="block h-auto w-full" /></div>
          </div>
        );
      })}
    </div>
    {slideCount > 1 && <div className="mt-3 flex items-center justify-center gap-2" aria-label="Produktbild auswählen">
      {Array.from({ length: slideCount }, (_, index) => (
        <Button key={index} type="button" variant="ghost" size="icon" onClick={() => scrollToSlide(index)} aria-label={`Bild ${index + 1} anzeigen`} aria-current={activeIndex === index ? "true" : undefined} className={`h-3 min-h-3 rounded-full border-2 border-foreground p-0 transition-all ${activeIndex === index ? "w-7 bg-primary hover:bg-primary" : "w-3 bg-background hover:bg-muted"}`} />
      ))}
    </div>}
    {slideCount > 1 && <div className="mx-auto mt-3 flex w-full flex-wrap justify-center gap-2 px-1 py-1">
      {product.video && <button type="button" onClick={() => scrollToSlide(0)} aria-label={`${product.name} Video anzeigen`} className={`h-14 w-14 flex-none overflow-hidden rounded-md border-2 p-0 ${activeIndex === 0 ? "border-primary ring-2 ring-primary" : "border-black"}`}>
        <img src={product.videoPoster || product.image} alt="" aria-hidden="true" loading="lazy" decoding="async" className="block h-full w-full object-cover" />
      </button>}
      {galleryImages.map((img, index) => {
        const isSet = setImage != null && index === 0;
        return (
          <button key={isSet ? "set-image" : img.url} type="button" onClick={() => scrollToSlide(index + slideOffset)} aria-label={`${img.altText || `${product.name} Produktbild ${index + 1}`} anzeigen`} className={`h-14 w-14 flex-none overflow-hidden rounded-md border-2 p-0 ${activeIndex === index + slideOffset ? "border-primary ring-2 ring-primary" : "border-black"}`}>
            <img src={isSet ? img.url : shopifyImageUrl(img.url, 160)} srcSet={isSet ? undefined : shopifyImageSrcSet(img.url, [96, 128, 160, 240])} sizes={isSet ? undefined : "56px"} alt="" aria-hidden="true" loading="lazy" decoding="async" className="block h-full w-full object-cover" />
          </button>
        );
      })}
    </div>}

  </div>;
}

export function ProductPageSticky({ shop, selectedBundle }: { shop: Shop; selectedBundle: Shop["bundles"][number] }) {
  if (!shop.showSticky) return null;
  return <div className="product-page-design fixed bottom-0 inset-x-0 z-40 bg-white border-t-2 border-black p-3 pb-[max(12px,env(safe-area-inset-bottom))] lg:hidden">
    <button className="comic-btn w-full text-sm py-3" style={{ backgroundColor: "#ffd618", color: "#000" }} disabled={selectedBundle.checkoutReady === false || shop.isAvailable(selectedBundle.productName) === false} onClick={() => shop.addSelection(selectedBundle)}>
      {selectedBundle.checkoutReady === false ? "BALD BESTELLBAR" : `IN DEN WARENKORB – ${price(selectedBundle.price)} €`}
    </button>
  </div>;
}

export function FreeShippingStatus({ selectedPrice, threshold = 29 }: { selectedPrice: number; threshold?: number }) {
  const remaining = Math.max(0, threshold - selectedPrice);
  return <div className="pt-4 flex items-center gap-2 text-xs font-semibold">
    {remaining === 0 && <span className="w-4 h-4 rounded-full bg-yellow-400 border-2 border-black flex items-center justify-center shrink-0"><Check className="w-2.5 h-2.5" /></span>}
    <span>{remaining === 0 ? "Versandkostenfrei" : `Noch ${price(remaining)} € bis zum Gratisversand`}</span>
  </div>;
}

export function ProductPromise() {
  return <div className="mt-4 mb-24 lg:mb-0 rounded-2xl border-2 border-black bg-white p-4 pb-5 shadow-[4px_4px_0_0_#000]">
    <h2 className="font-barlow font-extrabold text-base">UNSER VERSPRECHEN</h2>
    <p className="mt-2 text-xs font-semibold leading-relaxed"><span className="font-extrabold">4 Wochen Duftgarantie:</span> Riecht die Dose innerhalb von 4 Wochen ab Erhalt nicht mehr, bekommst du 100 % dein Geld für die Dose zurück — auch geöffnet (<a href="/garantie" className="underline">Garantiebedingungen</a>). Dazu gilt dein gesetzliches 14-tägiges Widerrufsrecht. Fragen? info@foquz.de</p>
  </div>;
}
