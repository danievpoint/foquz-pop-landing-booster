import { z } from "zod";

export const FLAVOR_HANDLES = [
  "peach-party",
  "thai-style",
  "lemon-breezy",
  "watermelon-flex",
  "blueberry-flow",
] as const;

export const tasteOptions = [
  { value: "fruity", label: "Fruchtig", description: "Ein fruchtiger Mix, ohne feste Sorte" },
  { value: "citrus", label: "Zitrus", description: "Spritzige Zitronennote" },
  { value: "berry", label: "Beeren", description: "Fruchtige Blaubeernote" },
  { value: "melon", label: "Melone", description: "Saftige Wassermelonennote" },
  { value: "peach", label: "Pfirsich", description: "Fruchtige Pfirsichnote" },
  { value: "herbal", label: "Kräuter", description: "Klassisch-kräftige Kräuternote" },
] as const;

export const intensityOptions = [
  { value: "mild", label: "Eher mild", description: "Eine dezentere Duftempfehlung" },
  { value: "medium", label: "Mittel", description: "Ein ausgewogener Frischemoment" },
  { value: "strong", label: "Intensiv", description: "Ein besonders kräftiges Duftprofil" },
] as const;

export type FlavorFinderRequest = {
  taste: (typeof tasteOptions)[number]["value"];
  intensity: (typeof intensityOptions)[number]["value"];
};

const recommendationSchema = z.object({
  handle: z.enum(FLAVOR_HANDLES),
  reason: z.string().trim().min(1).max(400),
  alternativeHandle: z.enum(FLAVOR_HANDLES),
  alternativeReason: z.string().trim().min(1).max(300),
}).strict().refine(
  (recommendation) => recommendation.handle !== recommendation.alternativeHandle,
  { message: "Die Alternative muss eine andere Sorte sein." },
);

export type FlavorRecommendation = z.infer<typeof recommendationSchema>;

export const parseFlavorRecommendation = (value: unknown): FlavorRecommendation =>
  recommendationSchema.parse(value);
