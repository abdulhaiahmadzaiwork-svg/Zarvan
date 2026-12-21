import { t } from "../i18n";
import { createFileRoute } from "@tanstack/react-router";

import { PageHero } from "../components/Shell";
import { company, contact, meta, services } from "../lib/site";
export const Route = createFileRoute("/contact")({
  // ?about= prefills the message, e.g. a contract reference from the contract register.
  validateSearch: (raw: Record<string, unknown>): { about?: string } => (typeof raw["about"] === "string" && raw["about"] ? { about: raw["about"].slice(0, 300) } : {}),
  head: () => ({
    meta: meta(
      `Contact — ${company.name}`,
      "Tell us about your project and we'll be in touch.",
    ),
  }),
  component: Contact,
});
const field =
  "ct-field w-full border-0 border-b border-input bg-transparent px-0 py-3 outline-hidden focus:border-primary";
const PREPARE = [
  "The project, its stage and where it is.",
  "The decision you are preparing to make, and when.",
  "The data, reports and agreements already available.",
];
// Kabul, approximately 34.53° N, 69.17° E.
function Locator() {
  return (
    <div
      className="ct-locator"
      aria-label="Office location: Kabul, Afghanistan, 34.53 degrees north, 69.17 degrees east"
      role="img"
    >
      <svg
        viewBox="0 0 200 200"
        fill="none"
        stroke="currentColor"
        aria-hidden="true"
      >
        <g className="ct-rings">
          <circle cx="100" cy="100" r="86" strokeDasharray="2 6" />
          <circle cx="100" cy="100" r="62" />
          <circle cx="100" cy="100" r="38" strokeDasharray="1 4" />
        </g>
        <g className="ct-sweep">
          <path d="M100 100L100 14" strokeWidth="1.2" />
          <path
            d="M100 100L100 14A86 86 0 0 1 160.8 39.2Z"
            fill="currentColor"
            fillOpacity=".08"
            stroke="none"
          />
        </g>
        <path d="M100 6V40M100 160V194M6 100H40M160 100H194" strokeWidth=".8" />
        <circle
          className="ct-pin"
          cx="100"
          cy="100"
          r="4"
          fill="currentColor"
          stroke="none"
        />
        <circle className="ct-pulse" cx="100" cy="100" r="4" />
      </svg>
      <div className="font-mono text-xs leading-relaxed tracking-[0.15em]">
        <p className="text-[var(--zarvan-gold-light)]">KABUL</p>
        <p>34.53° N</p>
        <p>69.17° E</p>
      </div>
    </div>
  );
}
function Contact() {
  const { about } = Route.useSearch();
  return (
    <>
      <PageHero
        eyebrow={contact.eyebrow}
        title={contact.title}
        text={contact.subtitle}
      />
      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-16 md:grid-cols-[1fr_1.35fr] md:gap-16">
        <aside className="ct-panel rounded-2xl p-8 md:p-10">
          <dl className="space-y-6">
            <div>
              <dt className="ct-label">{t("ui_84add5b29527")}</dt>
              <dd className="mt-2 text-lg">{company.email}</dd>
            </div>
            <div>
              <dt className="ct-label">{t("ui_77064d526523")}</dt>
              <dd className="mt-2 text-lg">{company.phone}</dd>
            </div>
            <div>
              <dt className="ct-label">{t("ui_6c3a72eaf623")}</dt>
              <dd className="mt-2 text-lg">{company.location}</dd>
            </div>
          </dl>
          <Locator />
          <div className="mt-10 border-t border-white/15 pt-8">
            <p className="ct-label">What helps us reply</p>
            <ol className="mt-4 space-y-3">
              {PREPARE.map((line, i) => (
                <li
                  key={line}
                  className="grid grid-cols-[2rem_1fr] text-sm leading-relaxed text-white/80"
                >
                  <span className="font-mono text-xs text-[var(--zarvan-gold-light)]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {line}
                </li>
              ))}
            </ol>
          </div>
        </aside>
        <form
          onSubmit={(e) => {
            e.preventDefault();
          }}
          className="grid content-start gap-10"
        >
          <fieldset className="grid gap-6">
            <legend className="ct-step">
              <span>01</span>About you
            </legend>
            <div className="grid gap-6 md:grid-cols-2">
              <label className="grid gap-1 text-sm text-muted-foreground">
                {t("ui_709a23220f2c")}
                <input required autoComplete="name" className={field} />
              </label>
              <label className="grid gap-1 text-sm text-muted-foreground">
                {t("ui_84add5b29527")}
                <input
                  required
                  type="email"
                  autoComplete="email"
                  className={field}
                />
              </label>
            </div>
          </fieldset>
          <fieldset className="grid gap-6">
            <legend className="ct-step">
              <span>02</span>Your project
            </legend>
            <label className="grid gap-1 text-sm text-muted-foreground">
              {t("ui_ae811e40c7c3")}
              <select className={`${field} bg-background`}>
                {services.map((s) => (
                  <option key={s.slug}>{s.title}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm text-muted-foreground">
              {t("ui_c876b83e2117")}
              <textarea rows={5} className={`${field} resize-y`} defaultValue={about} />
            </label>
          </fieldset>
          <div className="grid gap-4 border-t border-border pt-6">
            <p role="status" className="text-sm text-muted-foreground">
              {t("enquiry_pending")}
            </p>
            <button
              disabled
              aria-disabled="true"
              className="justify-self-start rounded-full bg-primary px-7 py-3 font-medium text-primary-foreground disabled:opacity-60"
            >
              {t("ui_4fba49b06fc9")}
            </button>
          </div>
        </form>
      </section>
    </>
  );
}
