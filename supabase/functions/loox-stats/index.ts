/**
 * Shopweite Loox-Bewertungen (Anzahl + Schnitt) für die Sterne-Zeile.
 *
 * GET /loox-stats -> { rating: 4.6, count: 110, distribution: {5: 78, ...} }
 *
 * Läuft serverseitig, damit Besucher ohne Einwilligung keine Daten an Loox senden.
 * Quelle ist das öffentliche Loox-Gesamtwidget; ausgewertet werden nur die
 * Sterne-Filter ("Filter by 5 stars, 78 reviews").
 */

const LOOX_AGGREGATE_URL = "https://loox.io/widget/CB2AJBwsHX/reviews";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS" };

export function parseLooxStats(html: string) {
  const distribution: Record<number, number> = {};
  for (const m of html.matchAll(/aria-label="(?:Filter by )?([1-5]) stars?, (\d+) reviews?"/g)) {
    distribution[Number(m[1])] = Number(m[2]);
  }
  const count = Object.values(distribution).reduce((a, b) => a + b, 0);
  if (Object.keys(distribution).length !== 5 || count < 1) return null;
  const sum = Object.entries(distribution).reduce((a, [stars, n]) => a + Number(stars) * n, 0);
  return { rating: Math.round((sum / count) * 10) / 10, count, distribution };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  try {
    const res = await fetch(LOOX_AGGREGATE_URL, { headers: { "Accept-Language": "de-DE" } });
    if (!res.ok) throw new Error(`Loox ${res.status}`);
    const stats = parseLooxStats(await res.text());
    if (!stats) throw new Error("Loox-Antwort nicht lesbar");
    return new Response(JSON.stringify(stats), {
      headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "public, max-age=3600, s-maxage=3600" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 502,
      headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }
});
