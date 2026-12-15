import { projects, site } from "@/data/site";

export const dynamic = "force-static";

export default function sitemap() {
  return [
    { url: site.url, priority: 1 },
    { url: `${site.url}/projects`, priority: 0.8 },
    ...projects.map((p) => ({ url: `${site.url}/projects/${p.slug}`, priority: 0.7 })),
  ];
}
