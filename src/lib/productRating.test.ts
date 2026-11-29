import { describe, expect, it, vi } from "vitest";
import { parseProductRating, combineRatings, fetchBundleRating } from "./productRating";
const metadata = (rating: string, count: string) => ({ rating: { value: rating }, count: { value: count } });
describe("Published product rating metadata", () => {
  it("reads real Shopify rating and count without rounding up", () => {
    expect(parseProductRating(metadata('{"value":"4.5","scale_max":"5.0"}', "21"))).toEqual({ rating: 4.5, count: 21 });
  });
  it.each([null, metadata("broken", "21"), metadata('{"value":6,"scale_max":5}', "21"), metadata('{"value":4,"scale_max":10}', "21"), metadata('{"value":4,"scale_max":5}', "0"), metadata('{"value":4,"scale_max":5}', "2.5")])("never invents scores for missing or invalid data", product => {
    expect(parseProductRating(product)).toBeNull();
  });
});

vi.mock("./shopify", async original => ({ ...await original<typeof import("./shopify")>(), storefrontApiRequest: vi.fn(async () => ({ data: { product: { rating: { value: '{"value":4.5,"scale_max":5}' }, count: { value: "10" } } } })) }));
it("weights scores by review count, not by flavour", () => {
 expect(combineRatings([{ rating: 5, count: 1 }, { rating: 4, count: 9 }])).toEqual({ rating: 4.1, count: 10 });
 expect(combineRatings([{ rating: 5, count: 1 }, null])).toBeNull();
});
it.each([["fruit-punch",30], ["fresh-flash",40], ["family-first",40], ["classic-starter",30], ["classic-squad",50], ["classic-vorrat",50]])("maps every flavour in %s without doubling review counts", async (handle, count) => {
 expect(await fetchBundleRating(String(handle))).toEqual({rating:4.5,count});
});
