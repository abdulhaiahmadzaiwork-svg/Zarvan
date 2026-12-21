import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let reduced = false;
let clockTime = 0;
const paused = vi.fn();
const unpaused = vi.fn();

beforeEach(() => {
  vi.resetModules();
  clockTime = 0;
  paused.mockClear();
  unpaused.mockClear();
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("reduced-motion") ? reduced : false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(
        private callback: (e: Partial<IntersectionObserverEntry>[]) => void,
      ) {}
      observe() {
        this.callback([{ isIntersecting: true }]);
      }
      disconnect() {}
    },
  );
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({
      ok: true,
      text: async () =>
        '<svg viewBox="0 0 1940 810" width="1940" height="810" role="img" aria-label="Oil and gas drawing"><rect/></svg>',
    })),
  );
  Object.assign(SVGSVGElement.prototype, {
    pauseAnimations: paused,
    unpauseAnimations: unpaused,
    setCurrentTime: (t: number) => {
      clockTime = t;
    },
    getCurrentTime: () => clockTime,
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function mount() {
  const { OilGasAnimation } =
    await import("../components/oilgas/OilGasAnimation");
  render(<OilGasAnimation />);
  await screen.findByRole("img", { name: "Oil and gas drawing" });
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Replay" })).toBeEnabled(),
  );
}

describe("Oil and gas animation", () => {
  it("plays when visible, keeps a manual pause and jumps to a stage", async () => {
    reduced = false;
    await mount();
    await waitFor(() => expect(unpaused).toHaveBeenCalled());
    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Separation" }));
    expect(clockTime).toBe(30);
    expect(screen.getByRole("button", { name: "Separation" })).toHaveAttribute(
      "aria-current",
      "step",
    );
    expect(
      screen.getByText(/separator divides the incoming fluids/),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pause" })).toBeInTheDocument();
  });

  it("shows a finished frame for reduced motion and stays paused", async () => {
    reduced = true;
    await mount();
    expect(clockTime).toBe(57);
    expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Drilling" }));
    });
    expect(clockTime).toBe(17.5);
    expect(unpaused).not.toHaveBeenCalled();
  });
});
