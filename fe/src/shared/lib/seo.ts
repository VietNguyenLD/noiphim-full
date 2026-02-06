import { buildAbsoluteUrl } from "@/shared/config/site";

export function normalizeWhitespace(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

export function stripHtml(value: string) {
  return value.replace(/<[^>]*>/g, " ");
}

export function truncate(value: string, maxLength: number) {
  if (value.length <= maxLength) return value;
  return value.slice(0, Math.max(0, maxLength - 1)).trimEnd() + "…";
}

export function toMetaDescription(value: string, maxLength = 160) {
  const normalized = normalizeWhitespace(stripHtml(value));
  return truncate(normalized, maxLength);
}

export function buildCanonicalUrl(pathname: string, params?: Record<string, string | undefined>) {
  const searchParams = new URLSearchParams();
  if (params) {
    Object.keys(params)
      .sort()
      .forEach((key) => {
        const value = params[key];
        if (value) searchParams.set(key, value);
      });
  }
  const suffix = searchParams.toString();
  const path = suffix ? `${pathname}?${suffix}` : pathname;
  return buildAbsoluteUrl(path);
}
