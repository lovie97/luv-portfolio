/**
 * Deployment path helpers.
 *
 * The site normally deploys at the domain root. For a side-by-side preview it
 * can also be built under a sub-path (e.g. /new-version) by setting
 * NEXT_PUBLIC_BASE_PATH at build time. Next.js prefixes <Link>, next/image and
 * its own assets automatically; plain anchors and metadata URLs must use
 * `withBasePath` so they resolve under the same prefix.
 */
export const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

/** Preview builds are never indexed; the canonical site stays the root deployment. */
export const isPreviewBuild = process.env.NEXT_PUBLIC_SITE_MODE === "preview";

/** Pure helper: prefix an internal, root-relative href with a base path (never twice). */
export function prefixPath(base: string, href: string): string {
  const prefix = base.replace(/\/+$/, "");
  if (!prefix) return href;
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  if (href === prefix || href.startsWith(`${prefix}/`)) return href;
  return `${prefix}${href}`;
}

export function withBasePath(href: string): string {
  return prefixPath(basePath, href);
}
