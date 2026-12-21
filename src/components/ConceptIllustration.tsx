// A supplied 2.5D drawing shown as a full-width image. Each drawing has a still copy without its
// one-off reveal: the browser picks it for visitors who ask for reduced motion, because an SVG
// shown as an image does not reliably see that preference itself. Drawings further down a page
// can wait until they scroll into view, so the reveal is seen rather than played off screen.
import { useEffect, useRef, useState } from "react";

export interface Illustration {
  src: string;
  still: string;
  alt: string;
  width: number;
  height: number;
}

export function ConceptIllustration({
  visual,
  deferUntilVisible = false,
}: {
  visual: Illustration;
  deferUntilVisible?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(!deferUntilVisible);

  useEffect(() => {
    if (show) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setShow(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShow(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [show]);

  return (
    <figure className="mx-auto max-w-7xl pt-10 sm:px-6 sm:pt-12">
      {/* The frame reserves the drawing's space so nothing moves when it arrives. */}
      <div
        ref={ref}
        style={{ aspectRatio: `${visual.width} / ${visual.height}` }}
        className="overflow-hidden bg-[#10202a] sm:rounded-md"
      >
        {show && (
          <picture>
            <source
              media="(prefers-reduced-motion: reduce)"
              srcSet={visual.still}
            />
            <img
              src={visual.src}
              width={visual.width}
              height={visual.height}
              alt={visual.alt}
              decoding="async"
              className="block h-auto w-full"
            />
          </picture>
        )}
      </div>
      <figcaption className="mt-3 px-6 text-xs text-muted-foreground sm:px-0">
        Conceptual illustration. It does not show a specific site or design.
      </figcaption>
    </figure>
  );
}
