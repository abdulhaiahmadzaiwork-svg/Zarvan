import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ConceptIllustration } from "../components/ConceptIllustration";

const visual = {
  src: "/visuals/open-pit/open-pit.svg",
  still: "/visuals/open-pit/open-pit-static.svg",
  alt: "Open-pit copper mine",
  width: 1600,
  height: 680,
};

afterEach(cleanup);

describe("Concept illustration", () => {
  it("offers a still copy for reduced motion and restarts the drawing on replay", () => {
    const { container } = render(
      <ConceptIllustration visual={visual} replay />,
    );
    const img = screen.getByRole("img", { name: "Open-pit copper mine" });
    expect(img).toHaveAttribute("src", visual.src);
    expect(container.querySelector("source")).toHaveAttribute(
      "srcset",
      visual.still,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Replay the animation" }),
    );
    expect(screen.getByRole("img")).toHaveAttribute(
      "src",
      `${visual.src}?replay=1`,
    );
  });
});
