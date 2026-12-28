import type { MetadataRoute } from "next";
import { appOrigin } from "@/lib/origin";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/panel", "/checkout", "/dev", "/api", "/login", "/certificates", "/verify/"] },
    sitemap: `${appOrigin()}/sitemap.xml`,
  };
}
