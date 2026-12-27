import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/dashboard/", "/panou/", "/vezerlopult/"],
    },
    sitemap: "https://x2pay.online/sitemap.xml",
  };
}