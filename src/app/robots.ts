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
        disallow: ["/terminal", "/admin", "/api/", "/unsubscribe", "/.data"],
      },
      // Explicitly welcome common AI / research crawlers to public pages
      {
        userAgent: "GPTBot",
        allow: ["/", "/llms.txt", "/how/"],
        disallow: ["/terminal", "/admin", "/api/", "/unsubscribe"],
      },
      {
        userAgent: "ChatGPT-User",
        allow: ["/", "/llms.txt"],
        disallow: ["/terminal", "/admin", "/api/", "/unsubscribe"],
      },
      {
        userAgent: "ClaudeBot",
        allow: ["/", "/llms.txt", "/how/"],
        disallow: ["/terminal", "/admin", "/api/", "/unsubscribe"],
      },
      {
        userAgent: "Google-Extended",
        allow: ["/", "/llms.txt", "/how/"],
        disallow: ["/terminal", "/admin", "/api/", "/unsubscribe"],
      },
      {
        userAgent: "PerplexityBot",
        allow: ["/", "/llms.txt", "/how/"],
        disallow: ["/terminal", "/admin", "/api/", "/unsubscribe"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
