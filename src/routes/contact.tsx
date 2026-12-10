import {t} from '../i18n';
import { createFileRoute } from "@tanstack/react-router";

import { PageHero } from "../components/Shell";
import { company, contact, meta, services } from "../lib/site";
export const Route = createFileRoute("/contact")({
    head: () => ({ meta: meta(`Contact — ${company.name}`, "Tell us about your project and we'll be in touch.") }),
    component: Contact,
});
const field = "w-full rounded-lg border border-input bg-transparent px-4 py-3 outline-hidden focus:border-primary";
function Contact() {

    return (<>
      <PageHero eyebrow={contact.eyebrow} title={contact.title} text={contact.subtitle}/>
      <section className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-[1fr_1.4fr]">
        <div className="space-y-6 text-muted-foreground">
          <div><p className="eyebrow">{t("ui_84add5b29527")}</p><p className="mt-2 text-foreground">{company.email}</p></div>
          <div><p className="eyebrow">{t("ui_77064d526523")}</p><p className="mt-2 text-foreground">{company.phone}</p></div>
          <div><p className="eyebrow">{t("ui_6c3a72eaf623")}</p><p className="mt-2 text-foreground">{company.location}</p></div>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); }} className="grid gap-4">
            <label className="grid gap-2 text-sm">{t("ui_709a23220f2c")}<input required className={field}/></label>
            <label className="grid gap-2 text-sm">{t("ui_84add5b29527")}<input required type="email" className={field}/></label>
            <label className="grid gap-2 text-sm">{t("ui_ae811e40c7c3")}<select className={`${field} bg-background`}>{services.map((s) => <option key={s.slug}>{s.title}</option>)}</select>
            </label>
            <label className="grid gap-2 text-sm">{t("ui_c876b83e2117")}<textarea rows={5} className={field}/></label>
            <p role="status" className="text-sm text-muted-foreground">{t("enquiry_pending")}</p><button disabled aria-disabled="true" className="mt-2 justify-self-start rounded-full bg-primary px-7 py-3 font-medium text-primary-foreground">{t("ui_4fba49b06fc9")}</button>
          </form>
      </section>
    </>);
}
