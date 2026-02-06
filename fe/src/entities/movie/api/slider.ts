import "server-only";

import type { Movie } from "@/entities/movie/model/types";

type ApiMovieImages = {
  poster?: string;
  backdrop?: string;
};

type ApiMovieGenre = {
  _id?: string;
  name?: string;
  slug?: string;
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
  imdb_rating?: string | number | { $numberDecimal?: string };
  rating?: string | number;
  runtime?: string | number;
  type?: number | string;
  genres?: ApiMovieGenre[];
  images?: ApiMovieImages;
  origin_country?: string[];
};

type ApiSliderItem = {
  order?: number;
  headline?: string;
  subhead?: string;
  cta_text?: string;
  movie?: ApiMovie;
};

type ApiSliderPayload = {
  items?: ApiSliderItem[];
};

export type HomeSliderItem = {
  movie: Movie;
  headline?: string | null;
  subhead?: string | null;
  ctaText?: string | null;
  originCountry?: string | null;
};

const DEFAULT_API_BASE = "http://localhost:3000";

function getApiBaseUrl() {
  const envBase =
    process.env.NEXT_PUBLIC_API_URL ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.SITE_URL ??
    DEFAULT_API_BASE;
  return envBase.endsWith("/") ? envBase.slice(0, -1) : envBase;
}

function toNumber(value: unknown, defaultValue: number) {
  if (typeof value === "object" && value !== null && "$numberDecimal" in value) {
    return toNumber((value as { $numberDecimal?: string }).$numberDecimal, defaultValue);
  }
  const parsed = typeof value === "string" ? parseFloat(value) : Number(value);
  return Number.isFinite(parsed) ? parsed : defaultValue;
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

function normalizeImageUrl(path: string | null | undefined) {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  if (path.startsWith("/")) return path;
  return `/${path}`;
}

function stripHtml(value: string | undefined | null) {
  if (!value) return "";
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function mapMovie(movie: ApiMovie, fallbackIndex: number): Movie {
  const id = movie._id ?? movie.public_id ?? `slider-${fallbackIndex}`;
  const title = movie.title ?? movie.english_title ?? "Untitled";
  const originalTitle = movie.english_title ?? movie.original_title ?? movie.title;
  const genres = (movie.genres ?? [])
    .map((genre) => genre.name)
    .filter((name): name is string => Boolean(name));
  const slug = movie.slug ?? id;

  const runtimeMinutes = Math.max(1, Math.round(toNumber(movie.runtime, 120)));
  const rawRating = movie.imdb_rating ?? movie.rating ?? movie.imdb_rating ?? movie.rating;
  const rating = Math.min(10, Math.max(0, toNumber(rawRating, 7.5)));
  const typeValue = typeof movie.type === "string" ? movie.type.toLowerCase() : movie.type;
  const isSeries =
    typeValue === 2 ||
    typeValue === "2" ||
    typeValue === "series" ||
    typeValue === "tv" ||
    typeValue === "show";

  const posterUrl = normalizeImageUrl(movie.images?.poster);
  const backdropUrl = normalizeImageUrl(movie.images?.backdrop) || posterUrl;
  const sliderUrl = normalizeImageUrl(movie.images?.backdrop) || backdropUrl || posterUrl;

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

export async function fetchHomeSlider(): Promise<HomeSliderItem[]> {
  const base = getApiBaseUrl();
  const url = `${base}/slider/home`;

  try {
    const response = await fetch(url, { cache: "no-store" });

    if (!response.ok) {
      return [];
    }

    const json = (await response.json()) as ApiSliderPayload;
    const items = json.items ?? [];

    return items
      .map((item, index) => {
        if (!item.movie) return null;
        return {
          movie: mapMovie(item.movie, index),
          headline: item.headline ?? null,
          subhead: item.subhead ?? null,
          ctaText: item.cta_text ?? null,
          originCountry: item.movie.origin_country?.[0] ?? null,
        };
      })
      .filter((item): item is HomeSliderItem =>
        Boolean(item?.movie?.backdrop || item?.movie?.poster)
      );
  } catch {
    return [];
  }
}
