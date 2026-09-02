import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { isPreviewBuild } from "@/lib/paths";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  if (isPreviewBuild) {
    // Side-by-side previews must never be indexed.
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
