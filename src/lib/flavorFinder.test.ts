import { describe, expect, it } from "vitest";
import { parseFlavorRecommendation } from "./flavorFinder";

const validRecommendation = {
  handle: "blueberry-flow",
  reason: "Du magst Beeren und ein ausgewogenes Duftprofil.",
  alternativeHandle: "watermelon-flex",
  alternativeReason: "Die saftige Melonennote bietet eine andere fruchtige Richtung.",
};

describe("parseFlavorRecommendation", () => {
  it("accepts a recommendation with two real, different flavours", () => {
    expect(parseFlavorRecommendation(validRecommendation)).toEqual(validRecommendation);
  });

  it("rejects a handle outside the shop catalogue", () => {
    expect(() => parseFlavorRecommendation({ ...validRecommendation, handle: "mango-mist" })).toThrow();
  });

  it("rejects the same flavour as its own alternative", () => {
    expect(() => parseFlavorRecommendation({ ...validRecommendation, alternativeHandle: validRecommendation.handle })).toThrow();
  });

  it("rejects missing explanation text", () => {
    expect(() => parseFlavorRecommendation({ ...validRecommendation, reason: "" })).toThrow();
  });
});
