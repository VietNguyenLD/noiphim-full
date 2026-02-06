import type { Metadata } from "next";
import { cache } from "react";
import { fetchMovieDetail } from "@/entities/movie/api/detail";
import { buildAbsoluteUrl, SITE_NAME } from "@/shared/config/site";
import { buildCanonicalUrl, toMetaDescription } from "@/shared/lib/seo";
import type { Actor, Episode, GalleryImage, RelatedMovie, Season } from "@/widgets/movie-detail/model/types";
import { MovieDetailView } from "@/widgets/movie-detail/ui/MovieDetailView";

type MovieDetailParams = Promise<{
  slug: string;
}>;

type MovieDetailSearchParams = {
  id?: string;
};

const getMovieDetail = cache(async (id: string) => fetchMovieDetail(id));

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

function getApiBaseUrl() {
  const envBase = process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_BASE;
  return envBase.endsWith("/") ? envBase.slice(0, -1) : envBase;
}

function toNumber(value: unknown, fallback: number) {
  const parsed = typeof value === "string" ? parseFloat(value) : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function mapSeasons(seasons: ApiSeason[]): Season[] {
  return seasons.map((season, index) => ({
    id: season.id ?? `season-${index}`,
    title: season.title ?? `Season ${season.season_number ?? index + 1}`,
    seasonNumber: season.season_number ?? index + 1,
  }));
}

function mapEpisodes(episodes: ApiEpisode[], fallbackImage: string): Episode[] {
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

async function fetchEpisodes(slug: string, fallbackImage: string) {
  try {
    const base = getApiBaseUrl();
    const response = await fetch(`${base}/movies/${encodeURIComponent(slug)}/episodes`, {
      cache: "no-store",
    });
    if (!response.ok) return { seasons: [] as Season[], episodes: [] as Episode[] };
    const json = (await response.json()) as ApiEpisodesPayload;
    const rawSeasons = json.seasons ?? [];
    const rawEpisodes = (json.episodes ?? []).filter((episode) => episode.is_active !== false);
    let seasons = mapSeasons(rawSeasons);
    if (seasons.length === 0 && rawEpisodes.length > 0) {
      seasons = [{ id: "season-1", title: "Season 1", seasonNumber: 1 }];
      rawEpisodes.forEach((episode) => {
        if (!episode.season_id) episode.season_id = "season-1";
      });
    }
    return { seasons, episodes: mapEpisodes(rawEpisodes, fallbackImage) };
  } catch {
    return { seasons: [] as Season[], episodes: [] as Episode[] };
  }
}

function buildMovieJsonLd(payload: Awaited<ReturnType<typeof getMovieDetail>>) {
  if (!payload) return null;
  const { movie, type } = payload;
  const directors = payload.directors ?? [];
  const baseUrl = buildAbsoluteUrl("/");
  const canonical = buildAbsoluteUrl(`/movie/${payload.slug}`);
  const description = toMetaDescription(movie.description);
  const datePublished = `${movie.year}-01-01`;

  const baseJson = {
    "@context": "https://schema.org",
    "@type": type === "series" ? "TVSeries" : "Movie",
    name: movie.title,
    alternateName: movie.originalTitle,
    description,
    image: [movie.posterUrl, movie.backdropUrl].filter(Boolean),
    datePublished,
    genre: movie.genres,
    countryOfOrigin: movie.country,
    contentRating: movie.pgRating,
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: movie.rating,
      bestRating: 10,
      worstRating: 1,
      ratingCount: 1,
    },
    director: directors.map((director) => ({
      "@type": "Person",
      name: director,
    })),
    url: canonical,
  };

  const breadcrumbJson = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Trang chủ",
        item: baseUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: movie.title,
        item: canonical,
      },
    ],
  };

  return [baseJson, breadcrumbJson];
}

export async function generateMetadata({
  params,
  searchParams: _searchParams,
}: {
  params: MovieDetailParams;
  searchParams?: MovieDetailSearchParams;
}): Promise<Metadata> {
  const { slug } = await params;
  const payload = await getMovieDetail(slug);

  if (!payload || !payload.isActive) {
    return {
      title: "Không tìm thấy phim",
      robots: {
        index: false,
        follow: true,
      },
    };
  }

  const { movie, type } = payload;
  const title = movie.title;
  const description = toMetaDescription(movie.description);
  const canonical = buildCanonicalUrl(`/movie/${payload.slug}`);

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      type: type === "series" ? "video.tv_show" : "video.movie",
      title: `${title} | ${SITE_NAME}`,
      description,
      url: canonical,
      images: [movie.backdropUrl || movie.posterUrl].filter(Boolean),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [movie.backdropUrl || movie.posterUrl].filter(Boolean),
    },
  };
}

export default async function MovieDetailPage({
  params,
  searchParams: _searchParams,
}: {
  params: MovieDetailParams;
  searchParams?: MovieDetailSearchParams;
}) {
  const { slug } = await params;
  const payload = await getMovieDetail(slug);
  const episodesData = await fetchEpisodes(
    slug,
    payload?.movie.backdropUrl || payload?.movie.posterUrl || ""
  );
  const jsonLd = buildMovieJsonLd(payload);

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      {payload ? (
        <MovieDetailView
          movie={payload.movie}
          episodes={episodesData.episodes}
          seasons={episodesData.seasons}
          actors={(payload.cast ?? []).map<Actor>((actor) => ({
            id: actor.id,
            name: actor.name,
            role: actor.role ?? actor.characterName ?? "",
            imageUrl: actor.imageUrl ?? undefined,
          }))}
          relatedMovies={[] as RelatedMovie[]}
          galleryImages={[] as GalleryImage[]}
        />
      ) : null}
    </>
  );
}
