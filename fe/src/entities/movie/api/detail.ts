import "server-only";

import { logUpstreamError, readUpstreamErrorBody } from "@/shared/lib/upstream";
import type { MovieDetail } from "@/widgets/movie-detail/model/types";

const MOVIE_DETAIL_PATH = "/movies";
const DEFAULT_API_BASE = "http://localhost:3000";

type ApiMovieDetail = {
  id?: string;
  title?: string;
  original_title?: string;
  slug?: string;
  plot?: string;
  year?: string | number;
  release_date?: string;
  duration_min?: string | number | null;
  rating_avg?: string | number;
  type?: string;
  status?: string | null;
  quality?: string | null;
  language?: string | null;
  subtitle?: string | null;
  content_rating?: string | null;
  poster_url?: string | null;
  backdrop_url?: string | null;
  is_active?: boolean;
  genres?: Array<{ id?: string; name?: string; slug?: string }>;
  countries?: Array<{ id?: string; name?: string; code?: string | null }>;
  cast?: Array<{
    id?: string;
    name?: string;
    slug?: string;
    avatar_url?: string | null;
    role_type?: string | null;
    character_name?: string | null;
    order_index?: number | null;
  }>;
};

type ApiPayload = ApiMovieDetail;

function toNumber(value: unknown, defaultValue: number) {
  if (typeof value === "object" && value !== null && "$numberDecimal" in value) {
    return toNumber((value as { $numberDecimal?: string }).$numberDecimal, defaultValue);
  }

  const parsed = typeof value === "string" ? parseFloat(value) : Number(value);
  return Number.isFinite(parsed) ? parsed : defaultValue;
}

function getApiBaseUrl() {
  const envBase = process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_BASE;
  return envBase.endsWith("/") ? envBase.slice(0, -1) : envBase;
}

function stripHtml(value: string | undefined | null) {
  if (!value) return "";
  return value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function pickYear(movie: ApiMovieDetail) {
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

function formatDuration(runtime: number) {
  if (runtime <= 0) return "N/A";
  const hours = Math.floor(runtime / 60);
  const minutes = runtime % 60;
  if (hours <= 0) return `${minutes}m`;
  return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
}

export type MovieDetailPayload = {
  movie: MovieDetail;
  id: string;
  slug: string;
  type: "movie" | "series";
  isActive: boolean;
  status?: string | null;
  quality?: string | null;
  language?: string | null;
  subtitle?: string | null;
  contentRating?: string | null;
  countries: string[];
  genres: string[];
  cast: Array<{
    id: string;
    name: string;
    role?: string | null;
    imageUrl?: string | null;
    characterName?: string | null;
    orderIndex?: number | null;
  }>;
};

export async function fetchMovieDetail(slug: string): Promise<MovieDetailPayload | null> {
  const base = getApiBaseUrl();
  const url = `${base}${MOVIE_DETAIL_PATH}/${encodeURIComponent(slug)}`;

  try {
    const response = await fetch(url, { cache: "no-store" });

    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }
      const body = await readUpstreamErrorBody(response);
      logUpstreamError("Local movie detail API error", {
        url,
        slug,
        status: response.status,
        statusText: response.statusText,
        body,
      });
      return null;
    }

    const result = (await response.json()) as ApiPayload;
    if (!result || !result.slug) return null;

    const runtimeMinutes = Math.max(1, Math.round(toNumber(result.duration_min, 0)));
    const rating = Math.min(10, Math.max(0, toNumber(result.rating_avg, 0)));
    const typeValue = result.type?.toLowerCase() ?? "movie";

    const posterUrl = result.poster_url ?? "";
    const backdropUrl = result.backdrop_url ?? posterUrl ?? "";

    const title = result.title ?? "Untitled";
    const originalTitle = result.original_title ?? title;
    const genres = (result.genres ?? [])
      .map((genre) => genre.name)
      .filter((name): name is string => Boolean(name));
    const countries = (result.countries ?? [])
      .map((country) => country.name)
      .filter((name): name is string => Boolean(name));
    const country = countries[0] ?? "Đang cập nhật";

    const movie: MovieDetail = {
      id: result.id ?? result.slug ?? slug,
      title,
      originalTitle,
      slug: result.slug ?? result.id ?? slug,
      posterUrl,
      backdropUrl,
      rating,
      year: pickYear(result),
      duration: runtimeMinutes > 0 ? formatDuration(runtimeMinutes) : "N/A",
      country,
      pgRating: result.content_rating ?? result.quality ?? "PG-13",
      genres: genres.length > 0 ? genres : ["Đang cập nhật"],
      description: stripHtml(result.plot) || "Chưa có mô tả.",
    };

    const cast = (result.cast ?? [])
      .map((member) => ({
        id: member.id ?? member.slug ?? "",
        name: member.name ?? "Unknown",
        role: member.character_name ?? member.role_type ?? "",
        imageUrl: member.avatar_url ?? null,
        characterName: member.character_name ?? null,
        orderIndex: member.order_index ?? null,
      }))
      .filter((member) => Boolean(member.id || member.name))
      .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));

    return {
      movie,
      id: movie.id,
      slug: result.slug ?? movie.id,
      type: typeValue === "series" ? "series" : "movie",
      isActive: result.is_active ?? true,
      status: result.status ?? null,
      quality: result.quality ?? null,
      language: result.language ?? null,
      subtitle: result.subtitle ?? null,
      contentRating: result.content_rating ?? null,
      countries,
      genres,
      cast,
    };
  } catch (error) {
    logUpstreamError("Local movie detail fetch failed", {
      slug,
      error: error instanceof Error ? error.message : "Unknown error",
    });
    return null;
  }
}
