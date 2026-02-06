import { ROPHIM_IMAGE } from "@/shared/config/constants";
import {
  ROPHIM_IMAGE_BASE_URL,
  ROPHIM_IMAGE_BACKDROP_SIZE,
  ROPHIM_IMAGE_POSTER_SIZE,
  ROPHIM_IMAGE_SLIDER_SIZE,
} from "@/shared/config/rophim.config.server";

type ImageKind = "poster" | "backdrop" | "slider";

const IMAGE_SIZE_BY_KIND = {
  poster: ROPHIM_IMAGE_POSTER_SIZE,
  backdrop: ROPHIM_IMAGE_BACKDROP_SIZE,
  slider: ROPHIM_IMAGE_SLIDER_SIZE,
} as const;

function sizeFor(kind: ImageKind) {
  return IMAGE_SIZE_BY_KIND[kind];
}

function trimImagePath(path: string, segments = ROPHIM_IMAGE.POSTER_PATH_SEGMENTS) {
  const parts = path.split("/").filter(Boolean);
  return parts.slice(-segments).join("/");
}

export function buildRophimImageUrl(path: string | undefined | null, kind: ImageKind = "poster") {
  if (!path) return null;
  const trimmedPath = trimImagePath(path);
  const size = sizeFor(kind);
  return `${ROPHIM_IMAGE_BASE_URL}/${size}/${trimmedPath}`;
}
