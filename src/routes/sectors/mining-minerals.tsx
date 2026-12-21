import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { PageHero } from "../../components/Shell";
import { ConceptIllustration } from "../../components/ConceptIllustration";
import { company, meta, sectors } from "../../lib/site";
const EngineeringExplorer = lazy(
  () => import("../../components/engineering/EngineeringExplorer"),
);
const OPEN_PIT = {
  src: "/visuals/open-pit/open-pit.svg",
  still: "/visuals/open-pit/open-pit-static.svg",
  alt: "Open-pit copper mine showing excavation, haulage, crushing and stockpiling",
  width: 1600,
  height: 680,
};
const UNDERGROUND = {
  src: "/visuals/underground/underground.svg",
  still: "/visuals/underground/underground-static.svg",
  alt: "Underground copper mine with drilling, ore loading, shaft hoisting, a winding access ramp and surface conveyors",
  width: 1940,
  height: 810,
};
const sector = sectors.find((item) => item.slug === "mining-minerals")!;
export const Route = createFileRoute("/sectors/mining-minerals")({
  head: () => ({
    meta: meta(`Mining & Minerals — ${company.name}`, sector.text),
  }),
  component: MiningMinerals,
});
function MiningMinerals() {
  return (
    <>
      <PageHero eyebrow={sector.name} title={sector.intro} text={sector.text} />
      <ConceptIllustration visual={OPEN_PIT} deferUntilVisible replay />
      <Suspense
        fallback={
          <div
            aria-busy="true"
            style={{ minHeight: "100vh", background: "#171a18" }}
          />
        }
      >
        <EngineeringExplorer
          scenes={["copper", "antimony", "zinc"]}
          label="Mining operations in 3D"
          title="Open pit, decline and shaft."
          intro="Three conceptual operations show how different deposits are mined and processed: an open-pit copper mine, a vein-hosted antimony mine reached by decline and a stratabound zinc mine served by a shaft."
          skipTo="mining-areas"
        />
      </Suspense>
      <ConceptIllustration visual={UNDERGROUND} deferUntilVisible />
      <section id="mining-areas" className="mx-auto max-w-7xl px-6 py-16">
        <ul className="grid gap-4 md:grid-cols-2">
          {sector.areas.map((area) => (
            <li key={area} className="border-t border-border py-4">
              {area}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
