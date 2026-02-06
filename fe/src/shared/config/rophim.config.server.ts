import "server-only";

import { ROPHIM_IMAGE } from "@/shared/config/constants";

const DEFAULTS = {
  apiBaseUrl: "https://rophimapi.net/v1",
  imageBaseUrl: "https://static.nutscdn.com/vimg",
};

function normalizeBaseUrl(url: string) {
  return url.endsWith("/") ? url.slice(0, -1) : url;
}

export const ROPHIM_API_BASE_URL = normalizeBaseUrl(
  process.env.ROPHIM_API_BASE_URL ?? DEFAULTS.apiBaseUrl
);

export const ROPHIM_IMAGE_BASE_URL = normalizeBaseUrl(
  process.env.ROPHIM_IMAGE_BASE_URL ?? DEFAULTS.imageBaseUrl
);

export const ROPHIM_IMAGE_POSTER_SIZE = ROPHIM_IMAGE.POSTER_SIZE;
export const ROPHIM_IMAGE_BACKDROP_SIZE = ROPHIM_IMAGE.BACKDROP_SIZE;
export const ROPHIM_IMAGE_SLIDER_SIZE = ROPHIM_IMAGE.SLIDER_SIZE;

export function buildRophimUrl(path: string, params: Record<string, string | number>) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${ROPHIM_API_BASE_URL}${normalizedPath}`);

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }

  return url.toString();
}
