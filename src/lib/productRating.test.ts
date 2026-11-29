import { describe, expect, it } from "vitest";
import { parseProductRating } from "./productRating";
const metadata = (rating: string, count: string) => ({ rating: { value: rating }, count: { value: count } });
describe("Published product rating metadata", () => {
  it("reads real Shopify rating and count without rounding up", () => {
    expect(parseProductRating(metadata('{"value":"4.5","scale_max":"5.0"}', "21"))).toEqual({ rating: 4.5, count: 21 });
  });
  it.each([null, metadata("broken", "21"), metadata('{"value":6,"scale_max":5}', "21"), metadata('{"value":4,"scale_max":10}', "21"), metadata('{"value":4,"scale_max":5}', "0"), metadata('{"value":4,"scale_max":5}', "2.5")])("never invents scores for missing or invalid data", product => {
    expect(parseProductRating(product)).toBeNull();
  });
});
