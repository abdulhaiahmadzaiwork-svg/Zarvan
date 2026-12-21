// The supplied 60-second oil and gas drawing, played inline so its own SMIL timeline can be paused,
// sought and replayed. The artwork is fetched once, only as it nears the screen; its ids and classes
// are prefixed in the file so they cannot clash with the page. It plays while on screen, stops when
// scrolled away or the tab is hidden, and a visitor's own pause holds until they press Play again.
// Visitors who ask for reduced motion see a finished frame and can still step through the stages.
import { useCallback, useEffect, useRef, useState } from "react";

const SRC = "/visuals/oil-gas/oil-gas.svg";
const END = 60;
const STILL = 57;
const FULL = "0 0 1940 810";

interface Stage {
  time: number;
  name: string;
  text: string;
  // Part of the drawing a phone frames for this stage, as an SVG viewBox.
  view: string;
}

const STAGES: Stage[] = [
  {
    time: 0,
    name: "Seismic survey",
    text: "The survey truck sends vibrations into the ground. Reflections help geophysicists map the rock layers.",
    view: "0 115 900 675",
  },
  {
    time: 8,
    name: "Drilling",
    text: "The rig drills a curved well towards the oil-bearing rock on the flank of the fold.",
    view: "60 115 900 675",
  },
  {
    time: 18,
    name: "Oil production",
    text: "The pumpjack lifts oil through the production tubing. The amber line traces its path to the separator.",
    view: "480 115 900 675",
  },
  {
    time: 24,
    name: "Gas production",
    text: "The gas well taps the gas cap above the oil. The pale blue line traces gas flow to the facility.",
    view: "620 115 900 675",
  },
  {
    time: 30,
    name: "Separation",
    text: "The separator divides the incoming fluids into gas, oil and produced water. Gas flows towards the compressor.",
    view: "960 115 900 675",
  },
  {
    time: 39,
    name: "Oil storage",
    text: "The tanks receive separated oil. The gold level indicators rise as the tanks fill.",
    view: "1040 115 900 675",
  },
  {
    time: 51,
    name: "Tanker loading",
    text: "The loading arm transfers oil from storage to the road tanker.",
    view: "1040 115 900 675",
  },
];

let artwork: Promise<string> | undefined;
const loadArtwork = () =>
  (artwork ??= fetch(SRC).then((response) => {
    if (!response.ok) throw new Error(`Artwork ${response.status}`);
    return response.text();
  }));

const stageAt = (t: number) =>
  Math.max(0, STAGES.filter((stage) => t >= stage.time).length - 1);

const clock = (t: number) =>
  `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

const media = (query: string) =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia(query).matches;

export function OilGasAnimation() {
  const frame = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement | null>(null);
  const tween = useRef(0);
  const [reduced] = useState(() => media("(prefers-reduced-motion: reduce)"));
  const [phone, setPhone] = useState(() => media("(max-width: 700px)"));
  const [near, setNear] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [tabShown, setTabShown] = useState(true);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  // A visitor's own pause. Reduced motion starts paused on a finished frame.
  const [held, setHeld] = useState(reduced);
  const [time, setTime] = useState(reduced ? STILL : 0);
  const [whole, setWhole] = useState(false);

  const ended = time >= END;
  const playing = ready && !held && !ended && onScreen && tabShown;
  const stage = stageAt(time);
  const current = STAGES[stage] ?? STAGES[0]!;

  // Fetch as the drawing approaches, and track whether it is on screen.
  useEffect(() => {
    const el = frame.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setNear(true);
      setOnScreen(true);
      return;
    }
    const approach = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setNear(true);
      },
      { rootMargin: "400px 0px" },
    );
    const view = new IntersectionObserver(
      (entries) => setOnScreen(entries.some((entry) => entry.isIntersecting)),
      { threshold: 0.25 },
    );
    approach.observe(el);
    view.observe(el);
    return () => {
      approach.disconnect();
      view.disconnect();
    };
  }, []);

  useEffect(() => {
    const update = () => setTabShown(document.visibilityState !== "hidden");
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(max-width: 700px)");
    const update = () => setPhone(query.matches);
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);

  // Insert the artwork once and hold its timeline until it is shown.
  useEffect(() => {
    if (!near) return;
    let live = true;
    loadArtwork()
      .then((markup) => {
        const el = host.current;
        if (!live || !el) return;
        el.innerHTML = markup;
        const art = el.querySelector("svg");
        if (!art) throw new Error("No drawing");
        art.removeAttribute("width");
        art.removeAttribute("height");
        art.setAttribute("class", "og-art block h-full w-full");
        art.pauseAnimations?.();
        art.setCurrentTime?.(reduced ? STILL : 0);
        svg.current = art;
        setReady(true);
      })
      .catch(() => {
        if (live) setFailed(true);
      });
    return () => {
      live = false;
    };
  }, [near, reduced]);

  useEffect(() => {
    const art = svg.current;
    if (!art) return;
    if (playing) art.unpauseAnimations?.();
    else art.pauseAnimations?.();
  }, [playing, ready]);

  // Follow the clock only while playing.
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      const art = svg.current;
      if (!art?.getCurrentTime) return;
      const t = art.getCurrentTime();
      if (t >= END) {
        art.pauseAnimations();
        art.setCurrentTime(END);
        setTime(END);
      } else setTime(t);
    }, 100);
    return () => window.clearInterval(id);
  }, [playing]);

  // On a phone the frame follows the active stage, unless the visitor asks for the whole field.
  const target = phone && !whole ? current.view : FULL;
  useEffect(() => {
    const art = svg.current;
    if (!art) return;
    cancelAnimationFrame(tween.current);
    const from = (art.getAttribute("viewBox") ?? FULL).split(" ").map(Number);
    const to = target.split(" ").map(Number);
    if (reduced || from.join(" ") === to.join(" ")) {
      art.setAttribute("viewBox", target);
      return;
    }
    const start = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / 700);
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      art.setAttribute(
        "viewBox",
        from.map((v, i) => (v + ((to[i] ?? v) - v) * e).toFixed(1)).join(" "),
      );
      if (k < 1) tween.current = requestAnimationFrame(step);
    };
    tween.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(tween.current);
  }, [target, ready, reduced]);

  const seek = useCallback((t: number) => {
    const clamped = Math.max(0, Math.min(END, t));
    svg.current?.setCurrentTime?.(clamped);
    setTime(clamped);
  }, []);

  const toggle = () => {
    if (ended) {
      seek(0);
      setHeld(false);
    } else setHeld((value) => !value);
  };

  const replay = () => {
    seek(0);
    setHeld(false);
  };

  const pick = (index: number) => {
    if (reduced) {
      // Show the stage's finished state rather than its empty first frame.
      const next = STAGES[index + 1]?.time ?? END;
      seek(Math.min(STILL, next - 0.5));
    } else {
      seek(STAGES[index]?.time ?? 0);
      setHeld(false);
    }
  };

  return (
    <figure className="og mx-auto max-w-7xl pt-10 sm:px-6 sm:pt-12">
      <div className="overflow-hidden bg-[#10202a] text-[#f6eee0] sm:rounded-md">
        <div
          ref={frame}
          className="relative aspect-[4/3] min-[701px]:aspect-[1940/810]"
        >
          <div ref={host} className="absolute inset-0" />
          {failed && (
            <p className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-[#c3d2d3]">
              The drawing could not be loaded.
            </p>
          )}
        </div>
        <div className="border-t border-white/10 px-4 pb-4 pt-3 sm:px-6">
          <div
            role="group"
            aria-label="Field animation playback"
            className="flex items-center gap-2 sm:gap-3"
          >
            <button
              type="button"
              onClick={toggle}
              disabled={!ready}
              className="min-w-[4.75rem] rounded bg-[#e8bc78] px-3 py-2 text-sm font-medium text-[#162831] hover:bg-[#f0cb8e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffc461] disabled:opacity-60"
            >
              {ended ? "Restart" : held ? "Play" : "Pause"}
            </button>
            <button
              type="button"
              onClick={replay}
              disabled={!ready}
              className="px-2 py-2 text-sm text-[#ece9da] hover:text-[#ffce80] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ffc461] disabled:opacity-60"
            >
              Replay
            </button>
            <input
              type="range"
              min={0}
              max={END}
              step={0.1}
              value={time}
              disabled={!ready}
              aria-label="Time in seconds"
              aria-valuetext={`${clock(time)} of 1:00, ${current.name}`}
              onChange={(event) => seek(Number(event.target.value))}
              className="min-w-10 flex-1 accent-[#e7ad53]"
            />
            <output className="text-sm tabular-nums text-[#c3d2d3]">
              {clock(time)} / 1:00
            </output>
          </div>
          <div
            role="group"
            aria-label="Stages"
            className="mt-3 grid grid-cols-3 gap-1 sm:flex sm:flex-wrap sm:gap-x-4"
          >
            {STAGES.map((item, index) => (
              <button
                key={item.name}
                type="button"
                onClick={() => pick(index)}
                disabled={!ready}
                aria-current={index === stage ? "step" : undefined}
                className={`border-t-2 px-1 py-2 text-left text-xs sm:px-2 sm:text-sm ${index === stage ? "border-[#edba6d] text-[#ffce80]" : "border-[#3b555e] text-[#ece9da] hover:text-[#ffce80]"} focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ffc461]`}
              >
                {item.name}
              </button>
            ))}
          </div>
          <p
            aria-live="polite"
            className="mt-2 min-h-[3em] text-sm leading-relaxed text-[#c3d2d3]"
          >
            {current.text}
          </p>
          {phone && (
            <button
              type="button"
              onClick={() => setWhole((value) => !value)}
              className="text-xs text-[#ece9da] underline underline-offset-4 hover:text-[#ffce80]"
            >
              {whole ? "Follow the stages" : "Show the whole field"}
            </button>
          )}
        </div>
      </div>
      <figcaption className="mt-3 px-6 text-xs text-muted-foreground sm:px-0">
        Conceptual illustration. It does not show a specific site or design.
      </figcaption>
    </figure>
  );
}
