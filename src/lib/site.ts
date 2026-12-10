import siteData from "../../data/site.json";
import servicesData from "../../data/services.json";
import sectorsData from "../../data/sectors.json";
import projectsData from "../../data/projects.json";
import insightsData from "../../data/insights.json";

export type Service = (typeof servicesData)[number];
export type Sector = (typeof sectorsData)[number];
export type Project = (typeof projectsData)[number];
export type Insight = (typeof insightsData)[number];

export const company = siteData.company;
export const about = siteData.about;
export const contact = siteData.contact;

export const services = servicesData;
export const sectors = sectorsData;
export const projects = projectsData;
export const insights = insightsData;

export const serviceDetails = Object.fromEntries(
  servicesData.map((s) => [
    s.slug,
    {
      intro: s.intro,
      when: s.when,
      deliverables: s.deliverables,
      approach: s.approach,
    },
  ]),
);

export function meta(title: string, description: string) {
  return [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
  ];
}
