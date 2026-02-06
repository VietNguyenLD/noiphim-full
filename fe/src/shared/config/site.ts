export const SITE_NAME = "Nồi Phim";
export const SITE_DEFAULT_TITLE = "Nồi Phim - Xem phim online chất lượng cao";
export const SITE_DESCRIPTION =
  "Nồi Phim - Xem phim online chất lượng cao với kho phim mới nhất, phim bộ, phim lẻ, anime và nhiều thể loại khác.";
export const SITE_LOCALE = "vi_VN";
export const SITE_LOCALE_ALTERNATE = "en_US";
export const SITE_TWITTER_CARD = "summary_large_image";
export const DEFAULT_OG_IMAGE = "/og-default.svg";

export function getSiteUrl() {
  const url = process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || "http://localhost:3000";
  return url.endsWith("/") ? url.slice(0, -1) : url;
}

export function buildAbsoluteUrl(path: string) {
  const base = getSiteUrl();
  if (!path) return base;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return path.startsWith("/") ? `${base}${path}` : `${base}/${path}`;
}
