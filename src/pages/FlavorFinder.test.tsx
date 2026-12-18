import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import FlavorFinder from "./FlavorFinder";

const mocks = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke: mocks.invoke } } }));
vi.mock("@/components/Navbar", () => ({ default: () => <div /> }));
vi.mock("@/components/Footer", () => ({ default: () => <div /> }));
vi.mock("@/components/SeoHead", () => ({ default: () => null }));

const renderPage = () => render(
  <QueryClientProvider client={new QueryClient()}>
    <MemoryRouter><FlavorFinder /></MemoryRouter>
  </QueryClientProvider>,
);

describe("FlavorFinder", () => {
  beforeEach(() => mocks.invoke.mockReset());

  it("sends both choices and shows the returned products", async () => {
    mocks.invoke.mockResolvedValue({
      data: {
        handle: "blueberry-flow",
        reason: "Die Blaubeernote passt zu deiner Auswahl.",
        alternativeHandle: "watermelon-flex",
        alternativeReason: "Wassermelone ist eine saftige Alternative.",
      },
      error: null,
    });
    renderPage();
    const submit = screen.getByRole("button", { name: "Empfehlung erhalten" });
    expect(submit).toBeDisabled();

    fireEvent.click(screen.getByRole("radio", { name: /Beeren/ }));
    fireEvent.click(screen.getByRole("radio", { name: /Mittel/ }));
    expect(submit).toBeEnabled();
    fireEvent.click(submit);

    expect(await screen.findByRole("heading", { name: "BLUEBERRY FLOW" })).toBeInTheDocument();
    expect(screen.getByText("Die Blaubeernote passt zu deiner Auswahl.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Produkt ansehen" })).toHaveAttribute("href", "/produkt/blueberry-flow");
    expect(screen.getByRole("link", { name: "WATERMELON FLEX ansehen" })).toHaveAttribute("href", "/produkt/watermelon-flex");
    await waitFor(() => expect(mocks.invoke).toHaveBeenCalledWith("flavor-finder", {
      body: { taste: "berry", intensity: "medium" },
    }));
  });

  it("keeps the form usable when the recommendation fails", async () => {
    mocks.invoke.mockResolvedValue({ data: null, error: new Error("unavailable") });
    renderPage();
    fireEvent.click(screen.getByRole("radio", { name: /Zitrus/ }));
    fireEvent.click(screen.getByRole("radio", { name: /Eher mild/ }));
    fireEvent.click(screen.getByRole("button", { name: "Empfehlung erhalten" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Deine Auswahl bleibt erhalten");
    expect(screen.getByRole("button", { name: "Empfehlung erhalten" })).toBeEnabled();
    expect(screen.getByRole("radio", { name: /Zitrus/ })).toBeChecked();
  });
});
