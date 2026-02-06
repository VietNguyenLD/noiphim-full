"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { Movie } from "@/entities/movie/model/types";
import type { loadMovieDetailPayload } from "@/widgets/movie-detail/lib/persist";
import type {
  Actor,
  Episode,
  GalleryImage,
  MovieDetail,
  Season,
  RelatedMovie,
} from "@/widgets/movie-detail/model/types";
import { MovieDetailView } from "@/widgets/movie-detail/ui/MovieDetailView";

const STORAGE_PREFIX = "movie-detail";
const payloadCache = new Map<
  string,
  { raw: string; data: ReturnType<typeof loadMovieDetailPayload> }
>();

type ApiMovieDetail = {
  id?: string;
  slug?: string;
  title?: string;
  original_title?: string;
  plot?: string;
  year?: number | string;
  release_date?: string | null;
  duration_min?: number | string | null;
  rating_avg?: number | string;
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

type ApiSeason = {
  id?: string;
  movie_id?: string;
  season_number?: number;
  title?: string;
};

type ApiEpisode = {
  id?: string;
  movie_id?: string;
  season_id?: string;
  episode_number?: number;
  name?: string;
  air_date?: string | null;
  duration_min?: number | string | null;
  is_active?: boolean;
};

type ApiEpisodesPayload = {
  seasons?: ApiSeason[];
  episodes?: ApiEpisode[];
};

const DEFAULT_API_BASE = "http://localhost:3000";

function getStorageKey(id: string) {
  return `${STORAGE_PREFIX}:${id}`;
}

function readCachedPayload(idParam: string | null) {
  if (typeof window === "undefined") return null;
  const storageId = idParam ?? window.sessionStorage.getItem(`${STORAGE_PREFIX}:last`);
  if (!storageId) return null;
  const raw = window.sessionStorage.getItem(getStorageKey(storageId));
  if (!raw) return null;
  const cached = payloadCache.get(storageId);
  if (cached && cached.raw === raw) return cached.data;
  try {
    const data = JSON.parse(raw) as ReturnType<typeof loadMovieDetailPayload>;
    payloadCache.set(storageId, { raw, data });
    return data;
  } catch {
    return null;
  }
}

function mapMovieToDetail(movie: Movie): MovieDetail {
  return {
    id: movie.id,
    title: movie.title,
    originalTitle: movie.originalTitle ?? movie.title,
    slug: movie.slug ?? movie.id,
    posterUrl: movie.poster,
    backdropUrl: movie.backdrop,
    rating: movie.rating,
    year: movie.year,
    duration: movie.duration,
    country: "Đang cập nhật",
    pgRating: "PG-13",
    genres: movie.genres ?? [],
    description: movie.description,
  };
}

function getApiBaseUrl() {
  const envBase = process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_BASE;
  return envBase.endsWith("/") ? envBase.slice(0, -1) : envBase;
}

function toNumber(value: unknown, fallback: number) {
  const parsed = typeof value === "string" ? parseFloat(value) : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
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

function mapDetailToMovie(detail: ApiMovieDetail): MovieDetail {
  const rating = Math.min(10, Math.max(0, toNumber(detail.rating_avg, 0)));
  const runtimeMinutes = Math.max(0, Math.round(toNumber(detail.duration_min, 0)));
  const genres = (detail.genres ?? [])
    .map((genre) => genre.name)
    .filter((name): name is string => Boolean(name));
  const countries = (detail.countries ?? [])
    .map((country) => country.name)
    .filter((name): name is string => Boolean(name));
  const country = countries[0] ?? "Đang cập nhật";

  return {
    id: detail.id ?? detail.slug ?? "",
    title: detail.title ?? "Untitled",
    originalTitle: detail.original_title ?? detail.title ?? "Untitled",
    slug: detail.slug ?? detail.id ?? "",
    posterUrl: detail.poster_url ?? "",
    backdropUrl: detail.backdrop_url ?? detail.poster_url ?? "",
    rating,
    year: pickYear(detail),
    duration: runtimeMinutes > 0 ? formatDuration(runtimeMinutes) : "N/A",
    country,
    pgRating: detail.content_rating ?? detail.quality ?? "PG-13",
    genres: genres.length > 0 ? genres : ["Đang cập nhật"],
    description: stripHtml(detail.plot) || "Chưa có mô tả.",
  };
}

function mapCastToActors(cast: ApiMovieDetail["cast"]): Actor[] {
  const seen = new Set<string>();
  return (cast ?? [])
    .map((member, index) => {
      const baseId = member.id ?? member.slug ?? "";
      const fallbackId = `${baseId || "actor"}-${index}`;
      const key = baseId || fallbackId;
      return {
        id: key,
        name: member.name ?? "Unknown",
        role: member.character_name ?? member.role_type ?? "",
        imageUrl: member.avatar_url ?? undefined,
      };
    })
    .filter((actor) => {
      if (!actor.id && !actor.name) return false;
      if (seen.has(actor.id)) return false;
      seen.add(actor.id);
      return true;
    });
}

function mapSeasons(seasons: ApiSeason[]): Season[] {
  return seasons.map((season, index) => ({
    id: season.id ?? `season-${index}`,
    title: season.title ?? `Season ${season.season_number ?? index + 1}`,
    seasonNumber: season.season_number ?? index + 1,
  }));
}

function mapEpisodes(
  episodes: ApiEpisode[],
  fallbackImage: string
): Episode[] {
  return episodes.map((episode, index) => {
    const durationValue = toNumber(episode.duration_min, 0);
    return {
      id: episode.id ?? `episode-${index}`,
      title: episode.name ?? `Tập ${episode.episode_number ?? index + 1}`,
      thumbnail: fallbackImage,
      duration: durationValue > 0 ? `${durationValue}m` : undefined,
      isLocked: false,
      isNew: false,
      quality: undefined,
      seasonId: episode.season_id ?? undefined,
      episodeNumber: episode.episode_number ?? undefined,
    };
  });
}

export function MovieDetailClient() {
  const params = useParams();
  const searchParams = useSearchParams();
  const idParam = searchParams.get("id") ?? (typeof params?.slug === "string" ? params.slug : null);
  const slugParam = typeof params?.slug === "string" ? params.slug : null;

  const getSnapshot = useCallback(() => readCachedPayload(idParam), [idParam]);
  const payload = useSyncExternalStore(
    () => () => undefined,
    getSnapshot,
    () => null
  );
  const [actors, setActors] = useState<Actor[]>([]);
  const [galleryImages] = useState<GalleryImage[]>([]);
  const [relatedMovies] = useState<RelatedMovie[]>([]);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [detailMovie, setDetailMovie] = useState<MovieDetail | null>(null);
  const [isActive, setIsActive] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const cachedMovie = useMemo(
    () => (payload ? mapMovieToDetail(payload.movie) : null),
    [payload]
  );

  useEffect(() => {
    if (!slugParam) return;
    const controller = new AbortController();

    const fetchDetail = async () => {
      try {
        setIsLoading(true);
        setHasError(false);
        const base = getApiBaseUrl();
        const [detailResponse, episodesResponse] = await Promise.all([
          fetch(`${base}/movies/${slugParam}`, { signal: controller.signal }),
          fetch(`${base}/movies/${slugParam}/episodes`, { signal: controller.signal }),
        ]);

        if (!detailResponse.ok) {
          setHasError(true);
          setIsLoading(false);
          return;
        }

        const detailJson = (await detailResponse.json()) as ApiMovieDetail;
        if (!detailJson || detailJson.is_active === false) {
          setIsActive(false);
          setIsLoading(false);
          return;
        }

        const mappedMovie = mapDetailToMovie(detailJson);
        setDetailMovie(mappedMovie);
        setActors(mapCastToActors(detailJson.cast));
        setIsActive(true);

        if (episodesResponse.ok) {
          const episodesJson = (await episodesResponse.json()) as ApiEpisodesPayload;
          const rawSeasons = episodesJson.seasons ?? [];
          const rawEpisodes = (episodesJson.episodes ?? []).filter(
            (episode) => episode.is_active !== false
          );
          let nextSeasons = mapSeasons(rawSeasons);
          if (nextSeasons.length === 0 && rawEpisodes.length > 0) {
            nextSeasons = [
              {
                id: "season-1",
                title: "Season 1",
                seasonNumber: 1,
              },
            ];
            rawEpisodes.forEach((episode) => {
              if (!episode.season_id) {
                episode.season_id = "season-1";
              }
            });
          }
          setSeasons(nextSeasons);
          setEpisodes(mapEpisodes(rawEpisodes, mappedMovie.backdropUrl || mappedMovie.posterUrl));
        } else {
          setSeasons([]);
          setEpisodes([]);
        }

        setIsLoading(false);
      } catch {
        setHasError(true);
        setIsLoading(false);
      }
    };

    void fetchDetail();
    return () => controller.abort();
  }, [slugParam]);

  const movie = detailMovie ?? cachedMovie;

  if (!movie && (isLoading || !hasError)) {
    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-3xl flex-col items-center justify-center gap-4 px-6 text-center">
        <h2 className="text-2xl font-bold">Đang tải dữ liệu phim</h2>
        <p className="text-sm text-muted">Vui lòng chờ trong giây lát.</p>
        <Link
          href="/"
          className="rounded-full bg-primary px-6 py-3 text-sm font-bold text-white shadow-lg shadow-primary/20"
        >
          Về trang chủ
        </Link>
      </div>
    );
  }

  if (!movie || !isActive || hasError) {
    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-3xl flex-col items-center justify-center gap-4 px-6 text-center">
        <h2 className="text-2xl font-bold">Phim không khả dụng</h2>
        <p className="text-sm text-muted">Nội dung bạn tìm kiếm hiện không có sẵn.</p>
        <Link
          href="/"
          className="rounded-full bg-primary px-6 py-3 text-sm font-bold text-white shadow-lg shadow-primary/20"
        >
          Về trang chủ
        </Link>
      </div>
    );
  }

  return (
    <MovieDetailView
      movie={movie}
      episodes={episodes}
      seasons={seasons}
      actors={actors}
      relatedMovies={relatedMovies}
      galleryImages={galleryImages}
    />
  );
}
