// Home page centrepiece: the supplied mineral processing line, drawn with the light viewer.
// It starts by itself when it nears the screen and draws only while visible.
import { Link } from "@tanstack/react-router";
import { useEffect, useId, useRef, useState } from "react";
import type { ProcessScene, ProcessStage } from "./processScene";
import "./engineering.css";

const base = import.meta.env.BASE_URL;
const MODEL = `${base}models/mineral/model.glb`;
const POSTER = `${base}models/mineral/poster.webp`;

// Camera stages and wording follow the supplied reference viewer.
const STAGES: ProcessStage[] = [
  {
    name: "Overview",
    title: "Mineral processing line",
    caption:
      "A conceptual plant from run-of-mine feed to concentrate thickening: unloading, crushing, grinding, conditioning, flotation and thickening.",
    theta: 0.24,
    phi: 0.68,
    distance: 64,
    target: [-6.1, 1.3, 0],
  },
  {
    name: "Feed and unloading",
    title: "Run-of-mine feed and unloading",
    caption:
      "A raised approach and unloading pad put the tipping edge above the hopper. The truck bed lifts and ore drops into the receiving hopper.",
    theta: 0.42,
    phi: 0.55,
    distance: 21,
    target: [-17, 2.5, 0],
  },
  {
    name: "Crushing",
    title: "Primary crushing",
    caption:
      "A jaw crusher reduces the ore before it is conveyed to the grinding stage.",
    theta: 0.42,
    phi: 0.55,
    distance: 16,
    target: [-8, 1.3, 0],
  },
  {
    name: "Grinding",
    title: "Grinding circuit",
    caption:
      "The mill shell rotates as crushed ore enters and is ground to a slurry.",
    theta: 0.42,
    phi: 0.55,
    distance: 16,
    target: [0.4, 1.3, 0],
  },
  {
    name: "Conditioning",
    title: "Slurry conditioning",
    caption:
      "An agitated tank conditions the slurry before separation in the flotation cells.",
    theta: 0.42,
    phi: 0.55,
    distance: 14,
    target: [5.1, 1.3, 0],
  },
  {
    name: "Flotation",
    title: "Flotation cells",
    caption:
      "The moving froth illustrates the valuable mineral being separated from the waste. It is not a simulation of flotation performance.",
    theta: 0.42,
    phi: 0.55,
    distance: 22,
    target: [11.7, 1.3, 0],
  },
  {
    name: "Thickening",
    title: "Concentrate thickening",
    caption:
      "The concentrate stream is directed to the thickener, where solids settle before further handling.",
    theta: 0.42,
    phi: 0.55,
    distance: 14,
    target: [17.5, 1.3, 0],
  },
];

type Status = "idle" | "loading" | "ready" | "fallback" | "error";

const media = (query: string) =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia(query).matches;

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export function ProcessShowcase({ skipTo }: { skipTo?: string }) {
  const uid = useId().replace(/:/g, "");
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<ProcessScene | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [loaded, setLoaded] = useState(0);
  const [stage, setStage] = useState(0);
  const [paused, setPaused] = useState(false);
  const [touring, setTouring] = useState(false);
  const [free, setFree] = useState(false);
  const [explore, setExplore] = useState(false);
  const [reduced] = useState(() => media("(prefers-reduced-motion: reduce)"));
  const [coarse] = useState(() => media("(pointer: coarse)"));
  const current = STAGES[stage] ?? STAGES[0]!;

  // Start when the section comes near the screen.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    let cancelled = false;
    const begin = async () => {
      if (sceneRef.current || !stageRef.current) return;
      if (!supportsWebGL()) {
        setStatus("fallback");
        return;
      }
      setStatus("loading");
      try {
        const module = await import("./processScene");
        if (cancelled || !stageRef.current) return;
        const scene = new module.ProcessScene(stageRef.current, {
          reducedMotion: reduced,
          coarsePointer: coarse,
          onFree: () => setFree(true),
        });
        sceneRef.current = scene;
        scene.setPaused(reduced);
        setPaused(reduced);
        await scene.load(
          MODEL,
          STAGES,
          (index) => setStage(index),
          (fraction) => !cancelled && setLoaded(fraction),
        );
        if (!cancelled) setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    };
    if (!("IntersectionObserver" in window)) {
      void begin();
      return;
    }
    const near = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          near.disconnect();
          void begin();
        }
      },
      { rootMargin: "300px 0px" },
    );
    near.observe(section);
    return () => {
      cancelled = true;
      near.disconnect();
    };
  }, [reduced, coarse]);

  // Draw only while the viewer is on screen.
  useEffect(() => {
    const el = stageRef.current;
    if (!el || status !== "ready" || !("IntersectionObserver" in window))
      return;
    const io = new IntersectionObserver((entries) =>
      sceneRef.current?.setVisible(
        entries.some((entry) => entry.isIntersecting),
      ),
    );
    io.observe(el);
    return () => io.disconnect();
  }, [status]);

  useEffect(
    () => () => {
      sceneRef.current?.dispose();
      sceneRef.current = null;
    },
    [],
  );

  const goTo = (index: number) => {
    setStage(index);
    setFree(false);
    if (sceneRef.current?.isTouring) {
      sceneRef.current.setTour(false);
      setTouring(false);
    }
    sceneRef.current?.goToStage(index);
  };
  const toggleTour = () => {
    const next = !touring;
    setTouring(next);
    setFree(false);
    if (next && paused) {
      setPaused(false);
      sceneRef.current?.setPaused(false);
    }
    sceneRef.current?.setTour(next);
  };
  const togglePause = () => {
    const next = !paused;
    setPaused(next);
    sceneRef.current?.setPaused(next);
  };
  const toggleExplore = () => {
    const next = !explore;
    setExplore(next);
    sceneRef.current?.setExplore(next);
  };
  const reset = () => {
    setFree(false);
    sceneRef.current?.reset();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const scene = sceneRef.current;
    if (!scene) return;
    const step = Math.PI / 24;
    const actions: Record<string, () => void> = {
      ArrowLeft: () => scene.orbit(-step, 0),
      ArrowRight: () => scene.orbit(step, 0),
      ArrowUp: () => scene.orbit(0, -step),
      ArrowDown: () => scene.orbit(0, step),
      "+": () => scene.zoom(1 / 1.15),
      "=": () => scene.zoom(1 / 1.15),
      "-": () => scene.zoom(1.15),
      "0": reset,
      Home: reset,
    };
    const action = actions[event.key];
    if (action) {
      event.preventDefault();
      action();
    }
  };

  const live = status === "ready";

  return (
    <section
      ref={sectionRef}
      className="eng eng-process"
      aria-labelledby={`${uid}-title`}
      data-status={status}
    >
      <div className="eng-intro">
        <p className="eng-label">Engineering in 3D</p>
        <h2 id={`${uid}-title`}>Follow the ore through a processing plant.</h2>
        <div className="eng-lede">
          <p>
            From the haul truck tipping run-of-mine ore to concentrate
            thickening. Step through each stage, start the tour or take the
            controls.
          </p>
          <p className="eng-more">
            More models:{" "}
            <Link to="/sectors/oil-gas">oil and gas and exploration</Link>,{" "}
            <Link to="/sectors/mining-minerals">copper, antimony and zinc</Link>
            .
          </p>
        </div>
        {skipTo && (
          <a className="eng-skip" href={`#${skipTo}`}>
            Skip the 3D model
          </a>
        )}
      </div>

      <div className="eng-track">
        <div className="eng-sticky">
          <div className="eng-frame">
            <div className="eng-panel">
              <div
                ref={stageRef}
                className={`eng-stage eng-process-stage${explore ? " is-exploring" : ""}`}
                tabIndex={live ? 0 : -1}
                role="img"
                aria-roledescription="interactive 3D model"
                aria-label={`Mineral processing line. ${current.caption} Use the arrow keys to rotate, plus and minus to zoom and 0 to reset.`}
                onKeyDown={onKeyDown}
              >
                <img
                  className={`eng-poster${live ? " is-hidden" : ""}`}
                  src={POSTER}
                  alt=""
                  width={1600}
                  height={1000}
                  decoding="async"
                  loading="lazy"
                />
                {status === "loading" && (
                  <div className="eng-loading" role="status">
                    <span>Loading model</span>
                    <span className="eng-loading-bar">
                      <span
                        style={{
                          transform: `scaleX(${Math.max(0.04, loaded)})`,
                        }}
                      />
                    </span>
                  </div>
                )}
                {(status === "fallback" || status === "error") && (
                  <p className="eng-fallback-note">
                    {status === "error"
                      ? "The 3D model could not be loaded. A still image is shown instead."
                      : "Your browser does not support interactive 3D. A still image is shown instead."}
                  </p>
                )}
              </div>

              <div className="eng-hud">
                <div className="eng-caption" aria-live="polite">
                  <p className="eng-step">
                    <span>Mineral processing</span>
                    <span>
                      {String(stage + 1).padStart(2, "0")} /{" "}
                      {String(STAGES.length).padStart(2, "0")}
                    </span>
                  </p>
                  <h3>{current.title}</h3>
                  <p>{current.caption}</p>
                </div>

                <div className="eng-controls">
                  <ol className="eng-views" aria-label="Process stages">
                    {STAGES.map((item, index) => (
                      <li key={item.name}>
                        <button
                          type="button"
                          aria-current={index === stage ? "step" : undefined}
                          onClick={() => goTo(index)}
                        >
                          <span className="eng-view-index">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="eng-view-name">{item.name}</span>
                        </button>
                      </li>
                    ))}
                  </ol>
                  {live && (
                    <div className="eng-tools">
                      {coarse && (
                        <button
                          type="button"
                          aria-pressed={explore}
                          onClick={toggleExplore}
                        >
                          {explore ? "Done" : "Explore"}
                        </button>
                      )}
                      {!reduced && (
                        <button
                          type="button"
                          className="eng-tour"
                          aria-pressed={touring}
                          onClick={toggleTour}
                        >
                          {touring ? "Stop tour" : "Tour"}
                        </button>
                      )}
                      <button
                        type="button"
                        aria-pressed={paused}
                        onClick={togglePause}
                      >
                        {paused ? "Play" : "Pause"}
                      </button>
                      <button
                        type="button"
                        className="eng-zoom"
                        aria-label="Zoom in"
                        onClick={() => sceneRef.current?.zoom(1 / 1.2)}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        className="eng-zoom"
                        aria-label="Zoom out"
                        onClick={() => sceneRef.current?.zoom(1.2)}
                      >
                        −
                      </button>
                      <button type="button" onClick={reset} disabled={!free}>
                        Reset
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <p className="eng-notice">
                <span className="eng-notice-help">
                  {coarse
                    ? "Tap Explore to rotate and pinch to zoom. "
                    : "Drag to rotate, right-drag to pan, Ctrl + scroll to zoom. "}
                </span>
                Conceptual process model with schematic geometry. It is not a
                validated engineering design or a process simulation.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ProcessShowcase;
