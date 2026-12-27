import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://x2pay.online";
  const locales = ["ro", "en", "hu"];

  const pages = [
    "",
    "/about",
    "/contact",
    "/pricing",
    "/x2qsmart",
  ];

  const localizedPaths: Record<string, Record<string, string>> = {
    "": { ro: "", en: "", hu: "" },
    "/about": { ro: "/despre", en: "/about", hu: "/rolunk" },
    "/contact": { ro: "/contact", en: "/contact", hu: "/kapcsolat" },
    "/pricing": { ro: "/preturi", en: "/pricing", hu: "/arak" },
    "/x2qsmart": { ro: "/x2qsmart", en: "/x2qsmart", hu: "/x2qsmart" },
  };

  const entries: MetadataRoute.Sitemap = [];

  for (const page of pages) {
    for (const locale of locales) {
      const path = localizedPaths[page]?.[locale] ?? page;
      entries.push({
        url: `${base}/${locale}${path}`,
        lastModified: new Date(),
        changeFrequency: page === "" ? "weekly" : "monthly",
        priority: page === "" ? 1 : 0.8,
      });
    }
  }

  return entries;
}