import "server-only";

import type { Movie } from "@/entities/movie/model/types";
import { ROPHIM_COLLECTIONS } from "@/shared/config/constants";
import { logUpstreamError } from "@/shared/lib/upstream";

export interface MovieSection {
  id: string;
  name: string;
  slug: string;
  movies: Movie[];
}

type ApiMovieImages = {
  poster?: string;
  backdrop?: string;
};

type ApiMovie = {
  _id?: string;
  public_id?: string;
  title?: string;
  original_title?: string;
  english_title?: string;
  slug?: string;
  overview?: string;
  year?: string | number;
  release_date?: string;
  imdb_rating?: string | number;
  rating?: string | number;
  runtime?: string | number;
  type?: number | string;
  genres?: Array<{ _id?: string; name?: string; slug?: string }>;
  images?: ApiMovieImages;
};

type ApiCollection = {
  _id?: string;
  name?: string;
  slug?: string;
  movies?: ApiMovie[];
};

type ApiPayload = {
  collections?: ApiCollection[];
  totalPages?: number;
};

const COLLECTIONS_PATH = "/collection/list";
const DEFAULT_API_BASE = "http://localhost:3000";

function toNumber(value: unknown, defaultValue: number) {
  const parsed = typeof value === "string" ? parseFloat(value) : Number(value);
  return Number.isFinite(parsed) ? parsed : defaultValue;
}

function getApiBaseUrl() {
  const envBase =
    process.env.NEXT_PUBLIC_API_URL ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.SITE_URL ??
    DEFAULT_API_BASE;
  return envBase.endsWith("/") ? envBase.slice(0, -1) : envBase;
}

function getCdnBaseUrl() {
  const envBase =
    process.env.NEXT_PUBLIC_CDN_URL ?? process.env.VITE_CDN_URL ?? "";
  if (!envBase) return "";
  return envBase.endsWith("/") ? envBase.slice(0, -1) : envBase;
}

function toImageUrl(path: string | null | undefined) {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const cdnBase = getCdnBaseUrl();
  return cdnBase ? `${cdnBase}${normalizedPath}` : normalizedPath;
}

function stripHtml(value: string | undefined | null) {
  if (!value) return "";
  return value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function pickYear(movie: ApiMovie) {
  if (movie.year) {
    return Math.max(1900, Math.floor(toNumber(movie.year, 2024)));
  }

  if (movie.release_date) {
    const parsed = new Date(movie.release_date);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.getFullYear();
    }
  }

  return 2024;
}

function mapMovie(movie: ApiMovie, fallbackIndex: number): Movie {
  const id = movie._id ?? movie.public_id ?? `movie-${fallbackIndex}`;
  const title = movie.title ?? movie.english_title ?? "Untitled";
  const originalTitle = movie.english_title ?? movie.original_title ?? movie.title;
  const genres = (movie.genres ?? [])
    .map((genre) => genre.name)
    .filter((name): name is string => Boolean(name));
  const slug = movie.slug ?? id;

  const runtimeMinutes = Math.max(1, Math.round(toNumber(movie.runtime, 120)));
  const rawRating =
    movie.imdb_rating ?? movie.rating ?? movie.imdb_rating ?? movie.rating;
  const rating = Math.min(10, Math.max(0, toNumber(rawRating, 7.5)));
  const typeValue =
    typeof movie.type === "string" ? movie.type.toLowerCase() : movie.type;
  const isSeries =
    typeValue === 2 ||
    typeValue === "2" ||
    typeValue === "series" ||
    typeValue === "tv" ||
    typeValue === "show";

  const posterUrl = toImageUrl(movie.images?.poster);
  const backdropUrl = toImageUrl(movie.images?.backdrop) || posterUrl;
  const sliderUrl = toImageUrl(movie.images?.backdrop) || backdropUrl || posterUrl;

  return {
    id,
    title,
    originalTitle,
    slug,
    poster: posterUrl ?? "",
    backdrop: backdropUrl ?? "",
    slider: sliderUrl ?? "",
    year: pickYear(movie),
    rating,
    duration: `${runtimeMinutes}m`,
    genres: genres.length > 0 ? genres : ["Đang cập nhật"],
    description: stripHtml(movie.overview) || "Chưa có mô tả.",
    type: isSeries ? "series" : "movie",
    isNew: pickYear(movie) >= 2025,
    matchScore: Math.round(rating * 10),
    resolution: "FHD",
  };
}

function mapCollection(collection: ApiCollection, index: number): MovieSection {
  const id = collection._id ?? `section-${index}`;
  const movies = (collection.movies ?? []).map((movie, movieIndex) => mapMovie(movie, movieIndex));

  return {
    id,
    name: collection.name ?? `Bộ sưu tập ${index + 1}`,
    slug: collection.slug ?? id,
    movies: movies.filter((movie) => Boolean(movie.poster || movie.backdrop)),
  };
}

export async function fetchCollections(
  page = ROPHIM_COLLECTIONS.DEFAULT_PAGE,
  limit = ROPHIM_COLLECTIONS.DEFAULT_LIMIT
): Promise<MovieSection[]> {
  const safeLimit = Math.min(limit, ROPHIM_COLLECTIONS.MAX_LIMIT);
  const base = getApiBaseUrl();
  const url = `${base}${COLLECTIONS_PATH}?page=${page}&limit=${safeLimit}`;

  try {
    const response = await fetch(url, { cache: "no-store" });

    if (!response.ok) {
      logUpstreamError("Local collections API error", {
        url,
        status: response.status,
        statusText: response.statusText,
      });
      return [];
    }

    const json = (await response.json()) as ApiPayload;
    const collections = json.collections ?? [];

    return collections.map(mapCollection).filter((section) => section.movies.length > 0);
  } catch (error) {
    logUpstreamError("Local collections fetch failed", {
      url,
      error: error instanceof Error ? error.message : "Unknown error",
    });
    return [];
  }
}
