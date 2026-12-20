// Typography in motion: masked word reveals, headings that rise into place as they scroll into view,
// a key word that gains weight with scrolling, self-drawing line diagrams, and the footer wordmark.
// Everything is static when the visitor prefers reduced motion or when scripts do not run.
import { useEffect, type ElementType } from "react";
import { useRouterState } from "@tanstack/react-router";

const prefersReduced = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Heading whose words rise one after another from behind a mask. The last word can carry the scroll weight shift. */
export function RevealText({
  text,
  as: Tag = "h1",
  className,
  emphasiseLast = false,
}: {
  text: string;
  as?: ElementType;
  className?: string;
  emphasiseLast?: boolean;
}) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <Tag className={`tm-words ${className ?? ""}`}>
      {words.map((word, i) => (
        <span key={`${word}-${i}`}>
          <span className="tm-word">
            <span
              className={`tm-word-in${emphasiseLast && i === words.length - 1 ? " tm-key" : ""}`}
              style={{ animationDelay: `${120 + i * 70}ms` }}
              data-tm-weight={
                emphasiseLast && i === words.length - 1 ? "" : undefined
              }
            >
              {word}
            </span>
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}

/** Mounted once in the root layout: watches the page for headings, diagrams, the weight shift and the footer. */
export function TypeMotion() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    const root = document.documentElement;
    if (prefersReduced() || !("IntersectionObserver" in window)) {
      root.classList.remove("tm-ready");
      return;
    }
    root.classList.add("tm-ready");
    const main = document.getElementById("main-content");
    const seen = new WeakSet<Element>();
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("tm-in");
          reveal.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    const visibility = new IntersectionObserver((entries) => {
      for (const entry of entries)
        entry.target.classList.toggle("is-paused", !entry.isIntersecting);
    });
    const scan = () => {
      if (!main) return;
      // Section headings below the fold rise into place. Headings already on screen are left alone.
      main
        .querySelectorAll<HTMLElement>(
          "h2:not(.eng h2):not(.home-sections h2):not(.tm-words), .tm-rise-target",
        )
        .forEach((el) => {
          if (seen.has(el)) return;
          seen.add(el);
          if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
          el.classList.add("tm-rise");
          reveal.observe(el);
        });
      document.querySelectorAll(".tm-draw, .tm-timeline, .tm-observe").forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        reveal.observe(el);
      });
      document.querySelectorAll(".tm-ticker").forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        visibility.observe(el);
      });
    };
    scan();
    const changes = new MutationObserver(scan);
    if (main) changes.observe(main, { childList: true, subtree: true });

    // Scroll-linked effects: the key word's weight and the footer wordmark fill.
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      document
        .querySelectorAll<HTMLElement>("[data-tm-weight]")
        .forEach((el) => {
          const p = Math.min(1, Math.max(0, y / 420));
          el.style.fontVariationSettings = `"wght" ${Math.round(330 + 250 * p)}`;
        });
      document.querySelectorAll<HTMLElement>(".tm-wordmark").forEach((el) => {
        const rect = el.getBoundingClientRect();
        const p = Math.min(
          1,
          Math.max(0, (window.innerHeight - rect.top) / rect.height),
        );
        el.style.setProperty("--fill", p.toFixed(3));
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      reveal.disconnect();
      visibility.disconnect();
      changes.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [path]);
  return null;
}

const TICKER: { text: string; lang?: "fa" | "ps" }[] = [
  { text: "Petroleum" },
  { text: "Mining" },
  { text: "Procurement" },
  { text: "Contracts" },
  { text: "Feasibility" },
  { text: "Due diligence" },
  { text: "نفت و گاز", lang: "fa" },
  { text: "معادن", lang: "fa" },
  { text: "تدارکات", lang: "fa" },
  { text: "قراردادها", lang: "fa" },
  { text: "نفت او ګاز", lang: "ps" },
  { text: "کانونه", lang: "ps" },
  { text: "قراردادونه", lang: "ps" },
];

/** Footer band: a slow ticker of the practice areas in English, Dari and Pashto, over a wordmark that fills as the page ends. */
export function FooterWordmark({ name }: { name: string }) {
  const items = [...TICKER, ...TICKER];
  return (
    <div className="tm-footer-band" aria-hidden="true">
      <div className="tm-ticker">
        <div className="tm-ticker-track">
          {items.map((item, i) => (
            <span
              key={i}
              className="tm-ticker-item"
              lang={item.lang}
              dir={item.lang ? "rtl" : undefined}
            >
              {item.text}
            </span>
          ))}
        </div>
      </div>
      <div className="tm-wordmark">
        <span className="tm-wordmark-outline">{name}</span>
        <span className="tm-wordmark-fill">{name}</span>
      </div>
    </div>
  );
}
