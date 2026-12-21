// A supplied 2.5D drawing shown as a full-width image under a page heading. Each drawing has a
// still copy without its one-off reveal: the browser picks it for visitors who ask for reduced
// motion, because an SVG shown as an image does not reliably see that preference itself.
export interface Illustration {
  src: string;
  still: string;
  alt: string;
  width: number;
  height: number;
}

export function ConceptIllustration({ visual }: { visual: Illustration }) {
  return (
    <figure className="mx-auto max-w-7xl pt-10 sm:px-6 sm:pt-12">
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
          className="block h-auto w-full sm:rounded-md"
        />
      </picture>
      <figcaption className="mt-3 px-6 text-xs text-muted-foreground sm:px-0">
        Conceptual illustration. It does not show a specific site or design.
      </figcaption>
    </figure>
  );
}
