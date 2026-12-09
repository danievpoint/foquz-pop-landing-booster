# Kampagne Dezember 2026: vier Landingpages

Code liegt auf `kampagne-xmas`, `main` und `neuesorten` (Live-Zweig, mit Lovable synchronisiert). Live geht ein Stand erst, wenn jemand in Lovable „Publish“ drückt.

| Seite | Pfad | Vorlage |
|---|---|---|
| A Xmas-Box | `/xmas` | `src/campaign/pages/CampaignProductPage.tsx` + `productContent.tsx` (Aufbau wie `/produkt/watermelon-flex`) |
| B Gaming | `/gaming` | dieselbe Vorlage + eigene Gaming-Sektion unter dem Kaufbereich |
| C Listicle 15-Uhr-Tief | `/magazin/15-uhr-tief` | `src/campaign/pages/ListiclePage.tsx` + `listicleContent.tsx` |
| D Listicle Thailand | `/magazin/thailand` | dieselbe Vorlage |

Alle vier Seiten sind freigegeben (`published` in `config.ts`; `false` = nur mit `?vorschau=1`).

Alle Seiten: `noindex, nofollow`, nirgends verlinkt, nicht in der Sitemap. A und B haben das normale Shop-Menü wie die Produktseiten, C und D nur Logo + Warenkorb.

**Preise (Stand 08.12.):** Probier-Duo 10,90 € (statt 14,98 €), Xmas-Box 39,90 € (statt 59,92 €), Wichtel-Vorrat 58,90 € (statt 89,88 €). Die Shopify-Bundles (Status „nicht gelistet“, nur Kanal Onlineshop) müssen dieselben Preise haben.

**Zentrale Konfiguration:** `src/campaign/config.ts` (Preise, Streichpreise, Produkt-IDs, Phase, Fristen, Bestand, Weihnachtsextra, abschaltbare Zeilen, Bewertungszahlen).
Phasen testen: `?phase=xmas`, `?phase=clearance`, `?datum=2026-12-18`.

## Offene Angaben (in `config.ts` als `null`/`false`)

- [ ] Freigabe der Preise und Streichpreise durch FOQUZ
- [x] Bundle-Produkte in Shopify anlegen und die Varianten-IDs eintragen (`variantId`); bis dahin zeigen die Buttons „Bald bestellbar“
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

- `/xmas` und `/gaming`: Galerie mit den FOQUZ-Lifestylefotos (Watermelon, Blueberry) und den Dosen; die Anlass-Karten mit Grafiken sind entfernt.
- Kein Sorten-Banner auf A/B: Die Banner der Produktseiten tragen „Fruchtig abheben“ bzw. „Fokus finden“, beides schließt das Briefing aus.
- Stockfotos (Unsplash-Lizenz, kostenlos kommerziell nutzbar, eingebunden über images.unsplash.com, mit Quellenangabe):
  - `/magazin/15-uhr-tief` Einstieg: Vitaly Gariev, unsplash.com/de/fotos/bl7h_R-PKpU
  - `/magazin/thailand` Einstieg: Kelvin Zyteng, unsplash.com/de/fotos/73sfSt2tjY4
  - `/gaming` Galeriebild `public/images/campaign/gaming-hero.webp` (Hintergrund): ELLA DON @elladon, unsplash.com/de/fotos/Pk6Y3yVVNz4
  - `/gaming` Gaming-Sektion: ELLA DON, unsplash.com/de/fotos/Pk6Y3yVVNz4
  - `/magazin/15-uhr-tief` je Punkt: 1 Vitaly Gariev (xolfPucwlPA), 2 Mike Von (pbNcsshSBYQ), 3 Jonathan J. Castellon (c7Z4vQoeIQk), 4 Mateusz Butkiewicz (jNk0_Bpd_xw)
  - `/magazin/thailand` je Punkt: 1 Pablo Rebolledo (fUyu88IKt0o, Chiang Mai), 2 Miikka Luotio (BMaRqz8sIiQ, Bangkok), 3 Khanh Nguyen (EljPjzpM45k), 5 Laurentiu Morariu (fUAvvEYby9w, Chiang Mai), 6 Phinxo WK (oU35MzCvwwE, Bahnhof Chiang Mai), 7 Leo_Visions (hGAsihN2lok)
  - Bei Fotos ohne gesicherten Ort in Thailand (Thailand 3 und 7) nennt die Bildunterschrift keinen Ort.
- Jeder Punkt der Artikel hat ein Bild direkt unter der Überschrift (`image` am Punkt). Eigene Fotos: 15-Uhr Punkt 5 Lifestylefoto Watermelon Flex, Thailand Punkt 4 (Ya Dom) Lifestylefoto Blueberry Flow.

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

- Galerie-Startbilder (selbst gebaut aus den freigestellten Dosenfotos): `/xmas` → `public/images/campaign/xmas-hero.webp` (nur in Phase „xmas“, danach automatisch ausgeblendet), `/gaming` → `public/images/campaign/gaming-hero.webp`.
