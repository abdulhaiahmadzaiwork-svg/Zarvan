import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { InvestmentWorkflow } from "../components/investment/InvestmentWorkflow";

beforeEach(() => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("prefers-reduced-motion"),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Investment and project development workflow", () => {
  it("draws six districts and shows each stage with its service link", async () => {
    const rootRoute = createRootRoute({
      component: () => <InvestmentWorkflow />,
    });
    const router = createRouter({
      routeTree: rootRoute,
      history: createMemoryHistory({ initialEntries: ["/"] }),
    });
    const { container } = render(<RouterProvider router={router} />);
    expect(
      await screen.findByRole("heading", {
        name: "One integrated development process",
        level: 3,
      }),
    ).toBeInTheDocument();
    expect(container.querySelectorAll("svg .district")).toHaveLength(6);
    fireEvent.click(screen.getByRole("button", { name: /Due diligence/ }));
    expect(
      screen.getByRole("heading", {
        name: "Understand the project before committing.",
        level: 3,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Due Diligence/i }),
    ).toHaveAttribute("href", "/services/technical-due-diligence");
    expect(container.querySelector("#district1")).toHaveClass("selected");
    expect(
      screen.getByText(/Not a specific project or investment commitment/),
    ).toBeInTheDocument();
  });
});
