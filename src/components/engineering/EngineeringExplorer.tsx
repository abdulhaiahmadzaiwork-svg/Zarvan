import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { EngineeringEngine } from "./engine";
import type { LiteEngine } from "./liteEngine";
import { conceptualNotice, engineeringScenes, type SceneId } from "./scenes";
import "./engineering.css";

type Status = "idle" | "loading" | "ready" | "fallback" | "error";

export interface EngineeringExplorerProps {
  scenes: SceneId[];
  label: string;
  title: string;
  intro: string;
  /** id of the element that follows the explorer, for the skip link. */
  skipTo?: string;
  /** Label of the button that starts the 3D view. */
  startLabel?: string;
}

const media = (query: string) =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia(query).matches;

export function EngineeringExplorer({
  scenes,
  label,
  title,
  intro,
  skipTo,
  startLabel = "Explore in 3D",
}: EngineeringExplorerProps) {
  const uid = useId().replace(/:/g, "");
  const [activeId, setActiveId] = useState<SceneId>(scenes[0] ?? "oilfield");
  const [view, setView] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [loaded, setLoaded] = useState(0);
  const [paused, setPaused] = useState(false);
  const [explore, setExplore] = useState(false);
  const [mode, setMode] = useState<"guided" | "free">("guided");
  const [touring, setTouring] = useState(false);
  const [reduced] = useState(() => media("(prefers-reduced-motion: reduce)"));
  const [coarse] = useState(() => media("(pointer: coarse)"));
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<EngineeringEngine | LiteEngine | null>(null);
  // Supplied models use the light renderer; only the procedural site visit needs the full engine.
  const lite = scenes.every((id) => !engineeringScenes[id].field);
  const [near, setNear] = useState(false);
  // The 3D engine starts only when the visitor asks for it; until then the still image is shown.
  const [activated, setActivated] = useState(false);
  const [engineReady, setEngineReady] = useState(false);
  const def = engineeringScenes[activeId];
  const views = def.views;
  const current = views[Math.min(view, views.length - 1)] ?? views[0]!;

  // Start loading only when the explorer approaches the viewport.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Fetch the engine code in the background once the explorer is near, so starting is quick.
  useEffect(() => {
    if (near) void (lite ? import("./liteEngine") : import("./engine"));
  }, [near, lite]);

  // Create the engine once, when the visitor starts the 3D view and WebGL2 is available.
  useEffect(() => {
    if (!activated || engineRef.current || !stageRef.current) return;
    let cancelled = false;
    (async () => {
      const { supportsWebGL2 } = await import("./webgl");
      const Engine = lite
        ? (await import("./liteEngine")).LiteEngine
        : (await import("./engine")).EngineeringEngine;
      if (cancelled || !stageRef.current) return;
      if (!supportsWebGL2()) {
        setStatus("fallback");
        return;
      }
      try {
        const lowPower =
          coarse ||
          (navigator.hardwareConcurrency ?? 8) <= 4 ||
          window.innerWidth < 768;
        engineRef.current = new Engine(stageRef.current, {
          quality: lowPower ? "low" : "high",
          reducedMotion: reduced,
          coarsePointer: coarse,
          onModeChange: setMode,
          onViewChange: (index) => {
            if (engineRef.current?.isTouring) setView(index);
          },
          onTourEnd: () => setTouring(false),
        });
        engineRef.current.setPaused(reduced);
        setPaused(reduced);
        setEngineReady(true);
      } catch {
        setStatus("fallback");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activated, coarse, reduced, lite]);

  useEffect(
    () => () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    },
    [],
  );

  // Load the active model whenever the selection changes.
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    let cancelled = false;
    setStatus("loading");
    setLoaded(0);
    engine
      .load(
        engineeringScenes[activeId],
        (fraction) => !cancelled && setLoaded(fraction),
      )
      .then(() => {
        if (cancelled) return;
        setStatus("ready");
      })
      .catch(() => !cancelled && setStatus("error"));
    return () => {
      cancelled = true;
    };
  }, [activeId, engineReady]);

  // Render only while on screen.
  useEffect(() => {
    const el = stageRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((entries) =>
      engineRef.current?.setVisible(
        entries.some((entry) => entry.isIntersecting),
      ),
    );
    io.observe(el);
    return () => io.disconnect();
  }, [status]);

  const toggleTour = () => {
    const next = !touring;
    setTouring(next);
    if (next && paused) {
      setPaused(false);
      engineRef.current?.setPaused(false);
    }
    engineRef.current?.setTour(next);
  };

  const selectScene = (id: SceneId) => {
    if (id === activeId) return;
    engineRef.current?.setTour(false);
    setTouring(false);
    setActiveId(id);
    setView(0);
  };

  // View buttons move the camera; the page itself never scrolls or pins.
  const goTo = useCallback((index: number) => {
    setView(index);
    if (engineRef.current?.isTouring) {
      engineRef.current.setTour(false);
      setTouring(false);
    }
    engineRef.current?.goToView(index);
  }, []);

  const togglePause = () => {
    const next = !paused;
    setPaused(next);
    engineRef.current?.setPaused(next);
  };
  const toggleExplore = () => {
    const next = !explore;
    setExplore(next);
    engineRef.current?.setExplore(next);
  };
  const reset = () => {
    engineRef.current?.reset();
    if (coarse && explore) toggleExplore();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const engine = engineRef.current;
    if (!engine) return;
    const step = Math.PI / 24;
    const actions: Record<string, () => void> = {
      ArrowLeft: () => engine.orbit(-step, 0),
      ArrowRight: () => engine.orbit(step, 0),
      ArrowUp: () => engine.orbit(0, -step),
      ArrowDown: () => engine.orbit(0, step),
      "+": () => engine.zoom(1 / 1.15),
      "=": () => engine.zoom(1 / 1.15),
      "-": () => engine.zoom(1.15),
      "0": () => engine.reset(),
      Home: () => engine.reset(),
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
      className="eng"
      aria-labelledby={`${uid}-title`}
      data-status={status}
    >
      <div className="eng-intro">
        <p className="eng-label">{label}</p>
        <h2 id={`${uid}-title`}>{title}</h2>
        <p className="eng-lede">{intro}</p>
        {skipTo && (
          <a className="eng-skip" href={`#${skipTo}`}>
            Skip the 3D explorer
          </a>
        )}
      </div>

      <div className="eng-track">
        <div className="eng-sticky">
          <div className="eng-frame">
            {scenes.length > 1 && (
              <div
                className="eng-tabs"
                role="tablist"
                aria-label="Choose an operation"
              >
                {scenes.map((id) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    id={`${uid}-tab-${id}`}
                    aria-selected={id === activeId}
                    aria-controls={`${uid}-panel`}
                    className="eng-tab"
                    onClick={() => selectScene(id)}
                  >
                    {engineeringScenes[id].tab}
                  </button>
                ))}
              </div>
            )}

            <div
              id={`${uid}-panel`}
              role={scenes.length > 1 ? "tabpanel" : undefined}
              aria-labelledby={
                scenes.length > 1 ? `${uid}-tab-${activeId}` : undefined
              }
              className="eng-panel"
            >
              <div
                ref={stageRef}
                className={`eng-stage${explore ? " is-exploring" : ""}`}
                tabIndex={live ? 0 : -1}
                role="img"
                aria-roledescription="interactive 3D model"
                aria-label={`${def.title}. ${def.summary} Use the arrow keys to rotate, plus and minus to zoom and 0 to reset.`}
                onKeyDown={onKeyDown}
              >
                <img
                  className={`eng-poster${live ? " is-hidden" : ""}`}
                  src={def.poster}
                  alt=""
                  width={1600}
                  height={1000}
                  decoding="async"
                  loading="lazy"
                />
                {!activated && (
                  <button
                    type="button"
                    className="eng-start"
                    onClick={() => setActivated(true)}
                  >
                    <span className="eng-start-icon" aria-hidden="true" />
                    {startLabel}
                    <span className="eng-start-note">
                      {def.tab}: interactive model
                    </span>
                  </button>
                )}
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
                    <span>{def.title}</span>
                    <span>
                      {String(view + 1).padStart(2, "0")} /{" "}
                      {String(views.length).padStart(2, "0")}
                    </span>
                  </p>
                  <h3>{current.title}</h3>
                  <p>{current.caption}</p>
                </div>

                <div className="eng-controls">
                  <ol className="eng-views" aria-label="Camera views">
                    {views.map((item, index) => (
                      <li key={item.name}>
                        <button
                          type="button"
                          aria-current={index === view ? "step" : undefined}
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
                      {def.tour && !reduced && (
                        <button
                          type="button"
                          className="eng-tour"
                          aria-pressed={touring}
                          onClick={toggleTour}
                        >
                          {touring ? "Stop tour" : "Site tour"}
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
                        onClick={() => engineRef.current?.zoom(1 / 1.2)}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        className="eng-zoom"
                        aria-label="Zoom out"
                        onClick={() => engineRef.current?.zoom(1.2)}
                      >
                        −
                      </button>
                      <button
                        type="button"
                        onClick={reset}
                        disabled={mode === "guided" && !explore}
                      >
                        {mode === "free" ? "Back to tour" : "Reset"}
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
                {def.notice ?? conceptualNotice}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default EngineeringExplorer;
