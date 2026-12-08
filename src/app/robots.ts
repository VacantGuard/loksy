import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/login",
          "/signup",
          "/forgot-password",
          "/reset-password",
          "/llms.txt",
          "/how/",
        ],
        disallow: ["/terminal", "/admin", "/api/", "/.data"],
      },
      // Explicitly welcome common AI / research crawlers to public pages
      {
        userAgent: "GPTBot",
        allow: ["/", "/llms.txt", "/how/"],
        disallow: ["/terminal", "/admin", "/api/"],
      },
      {
        userAgent: "ChatGPT-User",
        allow: ["/", "/llms.txt"],
        disallow: ["/terminal", "/admin", "/api/"],
      },
      {
        userAgent: "ClaudeBot",
        allow: ["/", "/llms.txt", "/how/"],
        disallow: ["/terminal", "/admin", "/api/"],
      },
      {
        userAgent: "Google-Extended",
        allow: ["/", "/llms.txt", "/how/"],
        disallow: ["/terminal", "/admin", "/api/"],
      },
      {
        userAgent: "PerplexityBot",
        allow: ["/", "/llms.txt", "/how/"],
        disallow: ["/terminal", "/admin", "/api/"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
