// Investment and project development workflow: the supplied 2.5D isometric drawing with six
// selectable stages. Each stage links to the Zarvan service that covers it. On narrow screens
// choosing a stage zooms the drawing to that part of the process so it stays readable.
import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { services } from "../../lib/site";
import { buildInvestmentScene } from "./investmentScene.js";
import "./investment.css";

interface Stage {
  label: string;
  title: string;
  desc: string;
  points: string[];
  services: string[];
}

// Wording from the supplied file; the service links map each stage to the existing services.
const STAGES: Stage[] = [
  {
    label: "Opportunity assessment",
    title: "Identify the right opportunity.",
    desc: "Screen petroleum and mining projects against geological, commercial and regulatory information.",
    points: [
      "Resource and project screening",
      "Investment opportunity assessment",
      "Preliminary risk identification",
    ],
    services: ["exploration-engineering"],
  },
  {
    label: "Due diligence",
    title: "Understand the project before committing.",
    desc: "Review the technical, legal and commercial basis of the opportunity and identify gaps.",
    points: [
      "Independent technical review",
      "Contract and regulatory assessment",
      "Data and risk verification",
    ],
    services: ["technical-due-diligence"],
  },
  {
    label: "Feasibility",
    title: "Test technical and commercial viability.",
    desc: "Assess the development concept, expected costs, risks and schedule before investment decisions.",
    points: [
      "Technical feasibility",
      "Capital and operating cost review",
      "Project economics and risk assessment",
    ],
    services: ["feasibility-studies", "environmental-social"],
  },
  {
    label: "Project structuring",
    title: "Establish a workable project framework.",
    desc: "Define the roles, contractual arrangements and commercial framework needed to progress the project.",
    points: [
      "Commercial and contract advisory",
      "Partner and responsibility structure",
      "Project development strategy",
    ],
    services: ["project-economics"],
  },
  {
    label: "Engineering planning",
    title: "Translate the concept into a development plan.",
    desc: "Prepare an integrated plan covering technical work, approvals, schedule and execution requirements.",
    points: [
      "Work programme and budget planning",
      "Technical and engineering coordination",
      "Procurement and implementation planning",
    ],
    services: ["project-management"],
  },
  {
    label: "Project development",
    title: "Move from plan to implementation.",
    desc: "Support the client through mobilisation, project execution, supervision and performance review.",
    points: [
      "Project implementation support",
      "Technical supervision",
      "Progress and performance monitoring",
    ],
    services: ["project-management"],
  },
];

const FULL = [20, 38, 1390, 490] as const;

export function InvestmentWorkflow() {
  const svg = useMemo(() => buildInvestmentScene(), []);
  const viewRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(-1);
  const [playKey, setPlayKey] = useState(0);
  const [narrow, setNarrow] = useState(false);
  const bySlug = useMemo(() => new Map(services.map((s) => [s.slug, s])), []);
  const stage = current >= 0 ? STAGES[current] : undefined;

  useEffect(() => {
    const query = window.matchMedia("(max-width: 700px)");
    const update = () => setNarrow(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // Highlight the chosen district; on narrow screens also zoom the drawing to it.
  useEffect(() => {
    const root = viewRef.current?.querySelector("svg");
    if (!root) return;
    root.querySelectorAll(".district").forEach((el, i) => {
      el.classList.toggle("selected", i === current);
    });
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const target = root.querySelector<SVGGraphicsElement>(
      `#district${current}`,
    );
    let goal: number[] = [...FULL];
    if (narrow && target) {
      // Frame the district together with its numbered marker on the road.
      const boxes = [target.getBBox()];
      const pin =
        root.querySelectorAll<SVGGraphicsElement>(".pin-dot")[current];
      if (pin) boxes.push(pin.getBBox());
      const x0 = Math.min(...boxes.map((b) => b.x));
      const y0 = Math.min(...boxes.map((b) => b.y));
      const x1 = Math.max(...boxes.map((b) => b.x + b.width));
      const y1 = Math.max(...boxes.map((b) => b.y + b.height));
      const pad = 18;
      // Keep the drawing's proportions so it is not stretched.
      const ratio = 0.6; // matches the phone frame in investment.css
      const width = Math.max(x1 - x0 + pad * 2, (y1 - y0 + pad * 2) / ratio);
      const height = width * ratio;
      goal = [
        (x0 + x1) / 2 - width / 2,
        (y0 + y1) / 2 - height / 2,
        width,
        height,
      ];
    }
    const from = (root.getAttribute("viewBox") ?? FULL.join(" "))
      .split(/\s+/)
      .map(Number);
    if (reduced) {
      root.setAttribute("viewBox", goal.join(" "));
      return;
    }
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 550);
      const k = 1 - Math.pow(1 - t, 3);
      root.setAttribute(
        "viewBox",
        from.map((v, i) => v + (goal[i]! - v) * k).join(" "),
      );
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [current, playKey, narrow]);

  return (
    <section className="inv" aria-labelledby="inv-title">
      <div className="inv-panel">
        <div className="inv-heading">
          <div>
            <p className="inv-label">How the work fits together</p>
            <h2 id="inv-title">Investment &amp; Project Development</h2>
            <p>From resource opportunity to industrial development.</p>
          </div>
          <button
            type="button"
            className="inv-replay"
            aria-label="Replay the drawing"
            onClick={() => {
              setCurrent(-1);
              setPlayKey((k) => k + 1);
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M4 10a8 8 0 1 1 2 7M4 4v6h6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Replay</span>
          </button>
        </div>
        <div
          key={playKey}
          ref={viewRef}
          className={`inv-view reveal${narrow && current >= 0 ? " zoomed" : ""}`}
          dangerouslySetInnerHTML={{ __html: svg }}
        />
        {narrow && current >= 0 && (
          <button
            type="button"
            className="inv-whole"
            onClick={() => setCurrent(-1)}
          >
            Show the whole process
          </button>
        )}
        <div className="inv-steps" role="group" aria-label="Project stages">
          {STAGES.map((s, i) => (
            <button
              key={s.label}
              type="button"
              className="inv-step"
              aria-pressed={i === current}
              onClick={() => setCurrent(i === current ? -1 : i)}
            >
              {i + 1}. {s.label}
            </button>
          ))}
        </div>
        <div className="inv-detail" aria-live="polite">
          {stage ? (
            <>
              <div>
                <h3>{stage.title}</h3>
                <p>{stage.desc}</p>
                <p className="inv-services">
                  {stage.services.map((slug, i) => {
                    const service = bySlug.get(slug);
                    if (!service) return null;
                    return (
                      <span key={slug}>
                        {i > 0 && " · "}
                        <Link to="/services/$slug" params={{ slug }}>
                          {service.title}
                        </Link>
                      </span>
                    );
                  })}
                </p>
              </div>
              <ul>
                {stage.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <div>
                <h3>One integrated development process</h3>
                <p>Select any stage to explore Zarvan’s advisory services.</p>
              </div>
              <ul>
                <li>Technical and commercial assessment</li>
                <li>Project structuring and planning</li>
                <li>Implementation and supervision</li>
              </ul>
            </>
          )}
        </div>
      </div>
      <p className="inv-note">
        Conceptual 2.5D workflow illustration. Not a specific project or
        investment commitment.
      </p>
    </section>
  );
}

export default InvestmentWorkflow;
