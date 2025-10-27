export const URLS = {
  nodes: "https://amine-moumen.lon1.digitaloceanspaces.com/utils/nodes.csv",
  rels: "https://amine-moumen.lon1.digitaloceanspaces.com/utils/relationships.csv",
};

export const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "quickstart", label: "Quick Start" },
  { id: "loading", label: "Loading Options" },
  { id: "features", label: "Features" },
  { id: "troubleshooting", label: "Troubleshooting" },
  { id: "scalability", label: "Scalability" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];
