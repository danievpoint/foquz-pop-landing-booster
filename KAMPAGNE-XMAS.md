# Kampagne Dezember 2026: vier Landingpages

Code liegt auf `kampagne-xmas`, `main` und `neuesorten` (Live-Zweig, mit Lovable synchronisiert). Auf foquz.de ist nichts veröffentlicht, bis jemand in Lovable „Publish“ drückt; auch dann bleiben die Seiten über `published` gesperrt.

| Seite | Pfad | Vorlage |
|---|---|---|
| A Xmas-Box | `/xmas?vorschau=1` | `src/campaign/pages/OfferPage.tsx` + `offerContent.tsx` |
| B Gaming | `/gaming?vorschau=1` | dieselbe Vorlage, andere Inhalte |
| C Listicle 15-Uhr-Tief | `/magazin/15-uhr-tief?vorschau=1` | `src/campaign/pages/ListiclePage.tsx` + `listicleContent.tsx` |
| D Listicle Thailand (Entwurf) | `/magazin/thailand?vorschau=1` | dieselbe Vorlage |

**Alle vier Seiten sind Entwürfe** (`published` in `config.ts`): nur mit `?vorschau=1` sichtbar, sonst Weiterleitung auf die Startseite. Freischalten je Seite nach Kais Freigabe.

Alle Seiten: `noindex, nofollow`, nirgends verlinkt, nicht in der Sitemap, Menü nur Logo + Warenkorb.

**Zentrale Konfiguration:** `src/campaign/config.ts` (Preise, Streichpreise, Produkt-IDs, Phase, Fristen, Bestand, Weihnachtsextra, abschaltbare Zeilen, Bewertungszahlen).
Phasen testen: `?phase=xmas`, `?phase=clearance`, `?datum=2026-12-18`.

## Offene Angaben (in `config.ts` als `null`/`false`)

- [ ] Freigabe der Preise und Streichpreise durch FOQUZ
- [ ] Bundle-Produkte in Shopify anlegen und die Varianten-IDs eintragen (`variantId`); bis dahin zeigen die Buttons „Bald bestellbar“
  - Shopify-Preis muss exakt dem Config-Preis entsprechen (der Warenkorb zeigt den Config-Preis)
  - Über die Shopify-Bundles-App angelegt → `onlineStoreOnly: true` (wie die bestehenden Bundles); als einfaches Produkt im Lovable-Kanal → `false`
- [ ] Weihnachtsextra Phase 1 (`xmasExtra`)
- [ ] Bestand je Sorte für Phase 2 (`stock`)
- [ ] „Erst in 30 Tagen zahlen“ (`showPayLater`)
- [ ] Erweiterte Garantie (`showExtendedGuarantee`)
- [ ] Aktuelle Loox-Zahl und Schnitt (`reviews`, Stand bisher 4,4 / 96 / 14.10.2026)
- [x] Seiten A–D freigeben (`published.xmas`, `.gaming`, `.listicle15Uhr`, `.thailand`)
- [ ] Weiterleitung tag-wach.de → `/magazin/15-uhr-tief` (erst nach Freigabe von Seite C) (dort nichts geändert)

## Bilder

Statt Platzhaltern stehen jetzt vorhandene FOQUZ-Motive und illustrierte Grafiken (`src/campaign/components/BrandGraphic.tsx`: Markenfarbe, Rasterpunkte, Symbole, Produktdose). Echte Fotos ersetzen sie später; Name und Motiv-Briefing stehen weiter im Inhalt (`placeholder`).

- `/xmas` Einstieg: Lifestylefoto Watermelon Flex (Shopify-Dateien)
- `/gaming` Einstieg: Lifestylefoto Blueberry Flow (`public/images/product-pages/blueberry-lifestyle.webp`)
- Anlässe `/xmas` und `/gaming` (je 5): Grafiken mit Symbol und Dose; Foto-Wunsch je 800 × 1000 (`xmas-anlass-*`, `gaming-anlass-*`)
- `/magazin/thailand` Einstieg: Grafik „Alltag in Thailand“; Foto-Wunsch `thailand-hero` 1080 × 720
- `/magazin/thailand` nach Punkt 4: Lifestylefoto Blueberry Flow statt Ya-Dom-Foto; Foto-Wunsch `thailand-ya-dom` (lizenziert)
- In den Shopify-Dateien gibt es keine Szenen-Fotos (Büro, Gym, Gaming, Thailand), nur Produkt- und Bundle-Bilder.
- optional: kurzes Video „Dose öffnen, riechen“ für den Einstieg von `/xmas`

## Pixel und Zustimmung (Prüfauftrag)

- Meta-Pixel (835106479686262), TikTok und Google Ads laden erst nach Zustimmung zu „Marketing“.
- Der Seitenaufruf der ersten Seite geht verloren, auch wenn der Besucher danach zustimmt: Bei Zustimmung wird nur der Pixel geladen, der PageView aber nicht nachgeschickt. Gezählt wird erst der nächste Seitenwechsel. Das erklärt die Lücke zwischen Link-Klicks und Seitenaufrufen.
- Im Seitencode gibt es keine Conversions API (serverseitig). Ob Shopify Käufe über den Meta-Kanal meldet, ist ungeprüft.
- Vorschlag (nicht umgesetzt, Rücksprache nötig): PageView beim Zustimmen nachsenden; Conversions API über die Shopify-Meta-Integration prüfen.
- Kampagnenseiten nutzen Pixel und Banner des Shops: PageView über den bestehenden Tracker, AddToCart beim Kaufbutton mit der gewählten Stufe.

## Herkunft bis zur Bestellung

- Seite + Stufe als Bestellattribut `foquz_lp`, z. B. `xmas_box`, `gaming_duo`, `listicle_15uhr_box`, `listicle_thailand_vorrat`.
- `utm_*` als Bestellattribute und an der Checkout-Adresse; `fbclid` und `tw_*` nur mit Marketing-Zustimmung.
- Ohne Zustimmung bleibt alles nur im Arbeitsspeicher der Seite (übersteht Artikel → Warenkorb, aber kein Neuladen); mit Zustimmung im sessionStorage.

## Abweichungen und Hinweise

- Streichpreis ist als „einzeln“ beschriftet (= Dosen × 7,49 €), nicht als früherer Preis.
- Seite C: „Im Alltags-Check überzeugt hat uns FOQUZ“ ersetzt durch „Genau dafür haben wir FOQUZ gemacht“, weil FOQUZ jetzt Absender ist.
- Versand: Produktseite sagt DHL 2–5 Werktage, /faq sagt Deutsche Post. Verwendet: DHL 2–5 Werktage (wie im Briefing).
- Asthma/Allergie: Produktseite „ärztlichen Rat einholen“, /faq „nicht verwenden“. Verwendet: die strengere /faq-Fassung.
- 25.–26.12.: noch Phase 1 mit „Lieferung nach Weihnachten“; Phase 2 ab 27.12.
- In Phase 2 heißt nur die Xmas-Box um (Vorrats-Box); „Wichtel-Vorrat“ bleibt laut Briefing.
- Die Dosen-Etiketten auf den Produktfotos tragen „Kurz riechen. Ab auf Wolke 7.“ – das ist Verpackung, nicht Seitentext.
- Bewertung „Kai S.“ stammt aus dem Advertorial; bitte in Loox gegenprüfen.
- Gratis-Sticker/Nasen-Stripes hängen nicht automatisch an den Kampagnen-Bundles.
- Bestehender Code nur ergänzt, nicht geändert: `src/lib/shopify.ts` (Varianten + Attribute), `src/contexts/CartContext.tsx` (Attribute im Warenkorb-Schlüssel), `src/lib/cartRules.ts` (Kampagnen-Bundles überleben Neuladen), `src/App.tsx` (Routen).
