import "server-only";

import type { Movie } from "@/entities/movie/model/types";
import { buildRophimImageUrl, buildRophimUrl } from "@/shared/config/env.server";
import { buildUpstreamHeaders, logUpstreamError } from "@/shared/lib/upstream";

const HOT_MOVIES_PATH = "/movie/hot";
const MAX_HOT_MOVIES = 8;

type ApiMovieImage = {
  path?: string;
  type?: number;
};

type ApiMovieImages = {
  posters?: ApiMovieImage[];
  horizontal_posters?: ApiMovieImage[];
  backdrops?: ApiMovieImage[];
};

type ApiMovieGenre = {
  name?: string;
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
  runtime?: string | number;
  type?: number | string;
  genres?: ApiMovieGenre[];
  images?: ApiMovieImages;
};

type ApiPayload = {
  status?: boolean;
  result?: ApiMovie[];
};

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

function pickImagePath(images: ApiMovieImages | undefined, kind: "poster" | "backdrop") {
  if (!images) return null;

  if (kind === "poster") {
    return (
      images.horizontal_posters?.[0]?.path ??
      images.posters?.[0]?.path ??
      images.backdrops?.[0]?.path ??
      null
    );
  }

  return (
    images.backdrops?.[0]?.path ??
    images.horizontal_posters?.[0]?.path ??
    images.posters?.[0]?.path ??
    null
  );
}

function mapMovie(movie: ApiMovie, fallbackIndex: number): Movie {
  const id = movie._id ?? movie.public_id ?? `hot-${fallbackIndex}`;
  const title = movie.title ?? movie.english_title ?? "Untitled";
  const originalTitle = movie.english_title ?? movie.original_title ?? movie.title;
  const genres = (movie.genres ?? [])
    .map((genre) => genre.name)
    .filter((name): name is string => Boolean(name));
  const slug = movie.slug ?? id;

  const runtimeMinutes = Math.max(1, Math.round(toNumber(movie.runtime, 120)));
  const rating = Math.min(10, Math.max(0, toNumber(movie.imdb_rating, 7.5)));
  const typeValue = typeof movie.type === "string" ? parseInt(movie.type, 10) : movie.type;

  const posterPath = pickImagePath(movie.images, "poster");
  const backdropPath = pickImagePath(movie.images, "backdrop");
  const posterUrl = buildRophimImageUrl(posterPath, "poster");
  const backdropUrl = buildRophimImageUrl(backdropPath, "backdrop") ?? posterUrl;
  const sliderUrl = buildRophimImageUrl(backdropPath, "slider") ?? backdropUrl ?? posterUrl;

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
    description: movie.overview ?? "Chưa có mô tả.",
    type: typeValue === 2 ? "series" : "movie",
    isNew: pickYear(movie) >= 2025,
    matchScore: Math.round(rating * 10),
    resolution: "FHD",
  };
}

export async function fetchHotMovies(): Promise<Movie[]> {
  const url = buildRophimUrl(HOT_MOVIES_PATH, {});

  try {
    const response = await fetch(url, {
      cache: "no-store",
      headers: buildUpstreamHeaders("https://rophimapi.net"),
    });

    if (!response.ok) {
      logUpstreamError("Rophim hot upstream error", {
        url,
        status: response.status,
        statusText: response.statusText,
      });
      return [];
    }

    const json = (await response.json()) as ApiPayload;
    const results = json.result ?? [];

    return results
      .slice(0, MAX_HOT_MOVIES)
      .map((movie, index) => mapMovie(movie, index))
      .filter((movie) => Boolean(movie.poster || movie.backdrop));
  } catch (error) {
    logUpstreamError("Rophim hot fetch failed", {
      error: error instanceof Error ? error.message : "Unknown error",
    });
    return [];
  }
}
