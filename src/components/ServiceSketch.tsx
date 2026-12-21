// Small line diagrams for the services list. Each draws itself when its card scrolls into view.
const SKETCHES: Record<string, { label: string; marks: React.ReactNode }> = {
  "feasibility-studies": {
    label: "Development options narrowing to one preferred case",
    marks: (
      <>
        <path pathLength={1} d="M24 60H92" />
        <path pathLength={1} d="M92 60C120 60 126 26 156 26H228" />
        <path pathLength={1} d="M92 60H228" />
        <path pathLength={1} d="M92 60C120 60 126 94 156 94H228" />
        <path pathLength={1} d="M228 60H262" />
        <circle pathLength={1} cx="276" cy="60" r="13" />
        <path pathLength={1} d="M228 20V32M228 54V66M228 88V100" />
      </>
    ),
  },
  "project-economics": {
    label: "Annual cash flow bars and cumulative cash curve",
    marks: (
      <>
        <path pathLength={1} d="M20 64H300" />
        <path
          pathLength={1}
          d="M44 64V92M68 64V100M96 64V52M124 64V44M152 64V40M180 64V42M208 64V46M236 64V50M264 64V56"
        />
        <path pathLength={1} d="M44 92C92 118 120 88 152 64S240 22 290 16" />
        <circle pathLength={1} cx="150" cy="64" r="4" />
      </>
    ),
  },
  "exploration-engineering": {
    label: "Rock layers with a borehole and sample points",
    marks: (
      <>
        <path pathLength={1} d="M18 40C70 32 120 46 170 38S260 30 302 38" />
        <path pathLength={1} d="M18 68C80 60 128 76 182 66S262 60 302 68" />
        <path pathLength={1} d="M18 96C76 90 140 104 196 94S270 90 302 96" />
        <path pathLength={1} d="M160 12V110" />
        <path pathLength={1} d="M148 12L160 0L172 12Z" />
        <path pathLength={1} d="M154 38H166M154 67H166M154 96H166" />
      </>
    ),
  },
  "technical-due-diligence": {
    label: "A report under review with checked items",
    marks: (
      <>
        <rect pathLength={1} x="40" y="10" width="110" height="100" />
        <path pathLength={1} d="M58 34H132M58 54H132M58 74H118M58 94H104" />
        <circle pathLength={1} cx="214" cy="54" r="30" />
        <path pathLength={1} d="M236 76L270 108" />
        <path pathLength={1} d="M200 54L210 64L230 42" />
      </>
    ),
  },
  "environmental-social": {
    label: "Terrain contours, a river and nearby communities",
    marks: (
      <>
        <ellipse pathLength={1} cx="104" cy="60" rx="70" ry="42" />
        <ellipse pathLength={1} cx="108" cy="58" rx="44" ry="26" />
        <ellipse pathLength={1} cx="112" cy="56" rx="18" ry="10" />
        <path pathLength={1} d="M188 110C206 84 236 82 246 60S276 22 300 10" />
        <circle pathLength={1} cx="250" cy="96" r="5" />
        <circle pathLength={1} cx="276" cy="78" r="5" />
        <circle pathLength={1} cx="222" cy="30" r="5" />
      </>
    ),
  },
  "project-management": {
    label: "Work programme bars with a milestone and progress line",
    marks: (
      <>
        <path pathLength={1} d="M30 22H120M70 46H190M110 70H230M170 94H280" />
        <path pathLength={1} d="M30 108H300" />
        <path pathLength={1} d="M290 84L300 94L290 104L280 94Z" />
        <path pathLength={1} d="M150 10V112" />
      </>
    ),
  },
};

export function ServiceSketch({ slug }: { slug: string }) {
  const sketch = SKETCHES[slug];
  if (!sketch) return null;
  return (
    <svg
      className="tm-draw h-28 w-full text-primary"
      viewBox="0 0 320 120"
      role="img"
      aria-label={sketch.label}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {sketch.marks}
    </svg>
  );
}
