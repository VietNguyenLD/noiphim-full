import { NextResponse, type NextRequest } from "next/server";
import type { Movie } from "@/entities/movie/model/types";
import { ROPHIM_COLLECTIONS } from "@/shared/config/constants";
import { buildRophimImageUrl, buildRophimUrl } from "@/shared/config/env.server";
import {
  buildUpstreamHeaders,
  logUpstreamError,
  readUpstreamErrorBody,
} from "@/shared/lib/upstream";

const COLLECTIONS_PATH = "/collection/list";

export const runtime = "nodejs";

function readPositiveInt(value: string | null, fallback: number, max?: number) {
  const parsed = value ? parseInt(value, 10) : fallback;
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }

  if (max && parsed > max) {
    return max;
  }

  return parsed;
}

type ApiMovieImage = {
  path?: string;
  type?: number;
};

type ApiMovieImages = {
  posters?: ApiMovieImage[];
  horizontal_posters?: ApiMovieImage[];
  backdrops?: ApiMovieImage[];
};

type ApiMovie = {
  _id?: string;
  title?: string;
  original_title?: string;
  english_title?: string;
  slug?: string;
  overview?: string;
  year?: string | number;
  release_date?: string;
  imdb_rating?: string | number;
  runtime?: string | number;
  type?: number | string;
  genres?: Array<{ name?: string }>;
  images?: ApiMovieImages;
};

type ApiCollection = {
  _id?: string;
  name?: string;
  slug?: string;
  movies?: ApiMovie[];
};

type ApiPayload = {
  status?: boolean;
  result?: {
    collections?: ApiCollection[];
  };
};

function toNumber(value: unknown, defaultValue: number) {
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
  const id = movie._id ?? `movie-${fallbackIndex}`;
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

function mapCollection(collection: ApiCollection, index: number) {
  const id = collection._id ?? `section-${index}`;
  const movies = (collection.movies ?? []).map((movie, movieIndex) => mapMovie(movie, movieIndex));

  return {
    id,
    name: collection.name ?? `Bộ sưu tập ${index + 1}`,
    slug: collection.slug ?? id,
    movies: movies.filter((movie) => Boolean(movie.poster || movie.backdrop)),
  };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = readPositiveInt(searchParams.get("page"), ROPHIM_COLLECTIONS.DEFAULT_PAGE);
  const limit = readPositiveInt(
    searchParams.get("limit"),
    ROPHIM_COLLECTIONS.DEFAULT_LIMIT,
    ROPHIM_COLLECTIONS.MAX_LIMIT
  );

  const url = buildRophimUrl(COLLECTIONS_PATH, { page, limit });

  try {
    const response = await fetch(url, {
      cache: "no-store",
      headers: buildUpstreamHeaders("https://rophimapi.net"),
    });

    if (!response.ok) {
      const body = await readUpstreamErrorBody(response);
      logUpstreamError("Rophim collections upstream error", {
        url,
        status: response.status,
        statusText: response.statusText,
        body,
      });
      return NextResponse.json(
        { ok: false, status: response.status, statusText: response.statusText, url },
        { status: 502 }
      );
    }

    const json = (await response.json()) as ApiPayload;
    const collections = json.result?.collections ?? [];
    const sections = collections.map(mapCollection).filter((section) => section.movies.length > 0);

    return NextResponse.json({ ok: true, sections, page, limit });
  } catch (error) {
    logUpstreamError("Rophim collections fetch failed", {
      url,
      error: error instanceof Error ? error.message : "Unknown error",
    });
    return NextResponse.json(
      { ok: false, message: "Failed to fetch collection list on the server.", url },
      { status: 500 }
    );
  }
}
