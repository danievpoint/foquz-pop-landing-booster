import { fireEvent, render, screen, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import BundleAddButton from "./BundleAddButton";
const state = vi.hoisted(() => ({ status: "available", add: vi.fn() }));
vi.mock("@/lib/setMix", () => ({ useBundleStatus: () => state.status }));
vi.mock("@/contexts/CartContext", () => ({ useCart: () => ({ addToCart: state.add }) }));
beforeEach(() => { state.status = "available"; state.add.mockClear(); });
afterEach(cleanup);
it("adds the selected native bundle directly", () => {
 render(<BundleAddButton handle="fresh-flash" />);
 fireEvent.click(screen.getByRole("button", { name: "IN DEN WARENKORB" }));
 expect(state.add).toHaveBeenCalledWith(1, expect.objectContaining({ id: "fresh-flash", price: 27.9 }));
});
it.each(["unavailable", "unverified"])("does not add bundles with status %s", status => {
 state.status = status; render(<BundleAddButton handle="fresh-flash" />);
 fireEvent.click(screen.getByRole("button"));
 expect(screen.getByRole("button")).toBeDisabled();
 expect(state.add).not.toHaveBeenCalled();
});
