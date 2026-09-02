import type { Metadata } from "next";
import { site } from "./site";
import type { Tool } from "./tools";
import { isPreviewBuild, withBasePath } from "./paths";

export const ogImage = { url: withBasePath("/og.png"), width: 1200, height: 630, alt: "Luv Patel — Complex problems, elegant systems." };

/** Metadata for a static page; keeps canonical + social tags consistent. */
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: site.locale,
      siteName: site.name,
      url: path,
      title: `${title} · ${site.name}`,
      description,
      images: [ogImage],
    },
    twitter: { card: "summary_large_image", title: `${title} · ${site.name}`, description, images: [ogImage.url] },
    ...(isPreviewBuild ? { robots: { index: false, follow: false } } : {}),
  };
}

export function toolMetadata(tool: Tool): Metadata {
  return pageMetadata({ title: tool.name, description: `${tool.tagline} ${tool.description}`, path: tool.href });
}
