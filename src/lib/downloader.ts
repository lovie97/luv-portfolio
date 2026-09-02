/**
 * Resolution of the YouTube downloader's service URL.
 *
 * The URL is baked in at build time from NEXT_PUBLIC_API_URL. When it is
 * missing, the code falls back to the repository's local-network development
 * address — useful on a dev machine, meaningless on the public site. These
 * helpers let the UI tell the two situations apart and fail honestly.
 */

/** Local-development default (kept from the original implementation). */
export const DEV_FALLBACK_API_URL = "http://192.168.68.101:8765";

export function resolveApiUrl(configured: string | undefined): { url: string; configured: boolean } {
  const trimmed = configured?.trim().replace(/\/+$/, "");
  return trimmed ? { url: trimmed, configured: true } : { url: DEV_FALLBACK_API_URL, configured: false };
}

/** True for hostnames where a LAN development backend could plausibly be reachable. */
export function isLocalHostname(hostname: string): boolean {
  const h = hostname.toLowerCase();
  return (
    h === "localhost" ||
    h === "127.0.0.1" ||
    h === "::1" ||
    h === "[::1]" ||
    h.endsWith(".local") ||
    h.endsWith(".localhost") ||
    /^10\./.test(h) ||
    /^192\.168\./.test(h) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(h)
  );
}

/**
 * Whether the downloader should present itself as available. A build without
 * a configured service URL only makes sense while developing locally.
 */
export function isServiceAvailable(configured: boolean, hostname: string): boolean {
  return configured || isLocalHostname(hostname);
}
