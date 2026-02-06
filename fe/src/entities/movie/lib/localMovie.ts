import type { Movie } from "@/entities/movie/model/types";

export type LocalMovieItem = {
  id?: string;
  slug?: string;
  title?: string;
  original_title?: string;
  other_titles?: string[];
  type?: string;
  year?: number | string | null;
  release_date?: string | null;
  duration_min?: number | string | null;
  status?: string | null;
  content_rating?: string | null;
  quality?: string | null;
  language?: string | null;
  subtitle?: string | null;
  plot?: string | null;
  poster_url?: string | null;
  backdrop_url?: string | null;
  trailer_url?: string | null;
  imdb_id?: string | null;
  tmdb_id?: number | string | null;
  popularity_score?: number | string | null;
  view_count?: number | string | null;
  rating_avg?: string | number | null;
  rating_count?: number | string | null;
  is_active?: boolean;
  created_at?: string | null;
  updated_at?: string | null;
};

function toNumber(value: unknown, fallback: number) {
  const parsed = typeof value === "string" ? parseFloat(value) : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function pickYear(item: LocalMovieItem) {
  if (item.year) {
    return Math.max(1900, Math.floor(toNumber(item.year, 2024)));
  }
  if (item.release_date) {
    const parsed = new Date(item.release_date);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.getFullYear();
    }
  }
  return 2024;
}

export function stripHtml(value: string | undefined | null) {
  if (!value) return "";
  return value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export function mapLocalMovieToMovie(item: LocalMovieItem, index: number): Movie {
  const id = item.id ?? item.slug ?? `movie-${index}`;
  const title = item.title ?? "Untitled";
  const originalTitle = item.original_title ?? title;
  const typeValue = item.type?.toLowerCase();
  const isSeries = typeValue === "series";
  const durationValue = toNumber(item.duration_min, 0);
  const ratingValue = toNumber(item.rating_avg, 0);
  const posterUrl = item.poster_url ?? "";
  const backdropUrl = item.backdrop_url ?? posterUrl ?? "";

  return {
    id,
    title,
    originalTitle,
    slug: item.slug ?? id,
    poster: posterUrl,
    backdrop: backdropUrl,
    slider: backdropUrl || posterUrl,
    year: pickYear(item),
    rating: Math.min(10, Math.max(0, ratingValue)),
    duration: durationValue > 0 ? `${Math.round(durationValue)}m` : "Đang cập nhật",
    genres: [],
    description: stripHtml(item.plot) || "Chưa có mô tả.",
    type: isSeries ? "series" : "movie",
    isNew: pickYear(item) >= 2025,
    matchScore: Math.round(Math.min(10, Math.max(0, ratingValue)) * 10),
    resolution: item.quality ?? "FHD",
  };
}
