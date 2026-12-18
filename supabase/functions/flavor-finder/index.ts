import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.25.76";
import { GatewayError, streamResponse } from "npm:@lovable.dev/ai-gateway";
import type {} from "../_shared/ai-gateway/models.d.ts";

const handles = ["peach-party", "thai-style", "lemon-breezy", "watermelon-flex", "blueberry-flow"] as const;
const requestSchema = z.object({
  taste: z.enum(["fruity", "citrus", "berry", "melon", "peach", "herbal"]),
  intensity: z.enum(["mild", "medium", "strong"]),
}).strict();

const recommendationSchema = z.object({
  handle: z.enum(handles),
  reason: z.string().trim().min(1).max(400),
  alternativeHandle: z.enum(handles),
  alternativeReason: z.string().trim().min(1).max(300),
}).strict().refine((value) => value.handle !== value.alternativeHandle);

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
});

const tasteLabels = {
  fruity: "fruchtiger Mix ohne feste Sorte",
  citrus: "Zitrus",
  berry: "Blaubeere",
  melon: "Wassermelone",
  peach: "Pfirsich",
  herbal: "klassische Kräuter",
};
const intensityLabels = { mild: "eher mild", medium: "mittel", strong: "besonders intensiv" };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Methode nicht erlaubt." }, 405);

  const input = requestSchema.safeParse(await req.json().catch(() => null));
  if (!input.success) {
    return json({ error: "Bitte triff eine gültige Auswahl.", fields: input.error.flatten().fieldErrors }, 400);
  }

  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions: `Du bist der FOQUZ-Sortenberater. Empfiehl genau eine Hauptsorte und eine davon verschiedene Alternative ausschließlich aus diesem Katalog:
- peach-party: Pfirsicharoma mit Menthol und Kräutern, fruchtig-frisch.
- thai-style: intensivstes Profil mit Menthol, Borneol und Kampferaroma, klassisch-kräftig.
- lemon-breezy: Zitronenaroma mit Menthol und Kräutern, fruchtig-frisch.
- watermelon-flex: Wassermelonenaroma mit Menthol und Kräutern, saftig-frisch.
- blueberry-flow: Blaubeeraroma mit Menthol und Kräutern, fruchtig-frisch.
Antworte auf Deutsch in der Du-Form. Der Grund soll konkret auf die Auswahl eingehen und jeweils höchstens zwei kurze Sätze haben. Sprich nur über Duft und Geschmacksrichtung. Keine medizinischen, gesundheitlichen, leistungsbezogenen oder konzentrationsbezogenen Aussagen. Keine Preise, Verfügbarkeit oder sonstigen unbestätigten Fakten. Antworte ausschließlich im vorgegebenen JSON-Schema.`,
      input: [{
        role: "user",
        content: `Gewünschte Dufrichtung: ${tasteLabels[input.data.taste]}. Gewünschte Intensität: ${intensityLabels[input.data.intensity]}. Erstelle die Empfehlung als JSON.`,
      }],
      reasoning: { effort: "low" },
      max_output_tokens: 700,
      text: {
        verbosity: "low",
        format: {
          type: "json_schema",
          name: "flavor_recommendation",
          strict: true,
          schema: {
            type: "object",
            properties: {
              handle: { type: "string", enum: handles },
              reason: { type: "string", maxLength: 400 },
              alternativeHandle: { type: "string", enum: handles },
              alternativeReason: { type: "string", maxLength: 300 },
            },
            required: ["handle", "reason", "alternativeHandle", "alternativeReason"],
            additionalProperties: false,
          },
        },
      },
    });

    let output = "";
    let refusal = "";
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") output += event.delta;
      if (event.type === "response.refusal.delta") refusal += event.delta;
    }

    if (refusal) return json({ error: "Dazu kann ich keine Empfehlung geben." }, 422);
    let candidate: unknown;
    try {
      candidate = JSON.parse(output);
    } catch {
      console.error("Flavor finder returned non-JSON output");
      return json({ error: "Die Empfehlung konnte nicht gelesen werden." }, 502);
    }

    const recommendation = recommendationSchema.safeParse(candidate);
    if (!recommendation.success) {
      console.error("Flavor finder returned invalid recommendation", recommendation.error.flatten());
      return json({ error: "Die Empfehlung konnte nicht gelesen werden." }, 502);
    }
    return json(recommendation.data);
  } catch (error) {
    if (error instanceof GatewayError) {
      console.error("Flavor finder AI Gateway error", {
        code: error.code,
        httpStatus: error.httpStatus,
        outcome: error.outcome,
        recovery: error.recovery,
        ids: error.ids,
      });
      const status = error.code === "rate_limited" ? 429 : error.code === "payment_required" ? 503 : 502;
      return json({ error: "Der Sortenberater ist gerade nicht erreichbar. Bitte versuche es später erneut." }, status);
    }
    console.error("Flavor finder application error", error instanceof Error ? error.message : "Unknown error");
    return json({ error: "Der Sortenberater ist gerade nicht erreichbar. Bitte versuche es später erneut." }, 500);
  }
});
