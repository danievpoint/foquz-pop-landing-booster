# Weihnachts-Hero A/B-Test

Experiment: `xmas-hero-2026-v1`, eingerichtet am 29.11.2026.

- **A – Geschenkbox auf Grün:** [Vorschau](https://www.foquz.de/?hero_preview=A)
- **B – Weihnachtsmann auf Blau:** [Vorschau](https://www.foquz.de/?hero_preview=B)
- Normale Besuche: zufällige 50/50-Verteilung; je Motiv passende Desktop- und Mobilgrafik. Texte, Angebote und Buttons identisch.
- Mit Analyse-Einwilligung bleibt die Variante im gleichen Browser bis zu 30 Tage erhalten. Ohne Einwilligung nur Zuordnung im Arbeitsspeicher, keine Messung. Kein geräteübergreifendes Profil.
- Vorschau-Links und lokale/Preview-Hosts werden nicht gemessen. Vorschau nicht als Werbe-Link verwenden. Zum normalen Shop vollständig ohne Vorschauparameter neu laden.

## Ergebnisse abrufen

Im [Lovable-Projekt](https://lovable.dev/projects/b5557d7b-5c75-4f8c-a157-bc62ed2bc935) unter Cloud die private Tabelle `hero_experiment_events` auswerten. Die fertige Abfrage liegt in `scripts/hero-experiment-report.sql`; sie lässt sich auch hier im FOQUZ-Chat über den verbundenen Lovable-Zugang ausführen. Es gibt bewusst keine öffentlich lesbare Statistik und kein neues öffentliches Admin-Dashboard.

Direkte Repository-Links: [Auswertungsabfrage](https://github.com/danievpoint/foquz-pop-landing-booster/blob/neuesorten/scripts/hero-experiment-report.sql). Im Lovable-Projekt „Cloud“ → „Database“ → `hero_experiment_events` öffnen; für die zusammengefassten Zahlen die Abfrage im SQL-Editor ausführen. Alternativ im FOQUZ-Chat „Zeig mir die aktuelle Weihnachts-A/B-Auswertung“ schreiben.

Die Abfrage liefert je Variante und Geräteklasse:

| Kennzahl | Definition |
|---|---|
| Gemessene Besucher | Zufällige Kennungen mit geladenem, mindestens zu 25 % sichtbarem Hero und Analyse-Einwilligung |
| Hero-Klicks | Besucher mit mindestens einem Klick auf einen der beiden Hero-Buttons |
| Warenkorbzugänge | Besucher mit mindestens einem hinzugefügten Artikel nach Hero-Kontakt |
| Checkout-Starts | Besucher, die über den normalen Kassen-Button einen verfügbaren Checkout öffnen |
| Checkout-Rate | Checkout-Besucher / gemessene Besucher |

Jeder Schritt zählt pro Kennung nur einmal. Neuladen erhöht den Nenner nicht. Die Geräteklasse entspricht der ersten Zuordnung. Direktaufrufe von Produktseiten ohne früheren gemessenen Hero-Kontakt zählen nicht. Browserblocker, abgelehnte Einwilligung und Verbindungsfehler begrenzen die Messung. Öffnen der Kasse über das Browser-Kontextmenü wird nicht als Checkout-Start erfasst.

## Käufe und Umsatz vergleichen

Shopify erhält bei zugeordneten Warenkörben die zusätzlichen Attribute `foquz_experiment`, `foquz_hero_variant` und `foquz_hero_participant`. Sie gehen über den Einzelprodukt-Checkout bzw. den nativen Bundle-Permalink mit. Auf realen Bestellungen sind diese Attribute die Zuordnung zum Test. Die Datenbank enthält **keine simulierten Käufe**; ein Checkout-Start oder eine Rückkehr zum Shop ist kein Zahlungsnachweis.

Für den abschließenden Vergleich bezahlte, nicht stornierte und nicht als Test markierte Shopify-Bestellungen mit diesem Experiment filtern und nach Variante gruppieren. Bestellnummern deduplizieren, Erstattungen abziehen. Kaufquote = eindeutige kaufende Teilnehmer / gemessene Besucher; Umsatz pro Besucher = zugeordneter Umsatz / gemessene Besucher. Mehrere Bestellungen desselben Teilnehmers zählen zur Kaufquote einmal, zum Umsatz vollständig. Derselbe Zeitraum und derselbe Umsatzbegriff müssen für beide Gruppen gelten. Die Kauf-/Umsatzauswertung wird aus den tatsächlichen Shopify-Bestellungen erstellt; sie ist kein automatisch synchronisiertes Dashboard.

Erst nach ausreichenden Daten bewerten, mindestens einen vollständigen Wochenzyklus abwarten und Mobil/Desktop getrennt kontrollieren. Wenige Käufe oder ein kurzfristiger Vorsprung ergeben noch keinen belastbaren Gewinner. Keine automatische Gewinner-Umschaltung und kein unbestelltes Enddatum.

## Technische Prüfung

Produktionsbuild, TypeScript und Tests prüfen Zuordnung, Einwilligung, Vorschau-Ausschluss, Deduplizierung und beide Checkout-Wege. Die produktive Messfunktion wurde anonym mit Testdaten auf Annahme und Deduplizierung geprüft; öffentliche Leserechte sind gesperrt. Die synthetischen Messdaten wurden anschließend entfernt. Shopify hat die Warenkorbattribute zurückgegeben. Es wurde keine Bestellung ausgelöst; der Eingang der Attribute an einer bezahlten Bestellung ist damit noch nicht praktisch nachgewiesen.

## Layoutkorrektur am 29.11.2026

Versandbanner nun auf beiden Geräteklassen oben zentriert; mobile Bildposition und Textbreite korrigiert, Unterzeile schwarz konturiert. Änderungen betreffen beide Varianten gleich. Bei Vergleichen über diese Veröffentlichung hinweg berücksichtigen, dass davor ein anderes mobiles Layout ausgeliefert wurde.

Erste Auswertung vor dieser Korrektur: A 1 gemessener Besucher, B 3; A 0 / B 1 Warenkorb- und Checkout-Besucher. Nur 4 Besucher insgesamt: kein belastbarer Gewinner. Ein Checkout-Start belegt keinen Kauf.
