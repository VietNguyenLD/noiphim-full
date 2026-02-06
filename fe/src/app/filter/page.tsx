import type { Metadata } from "next";
import { cache } from "react";
import type { Movie } from "@/entities/movie/model/types";
import type { LocalMovieItem } from "@/entities/movie/lib/localMovie";
import { mapLocalMovieToMovie } from "@/entities/movie/lib/localMovie";
import { buildAbsoluteUrl, SITE_DESCRIPTION, SITE_NAME } from "@/shared/config/site";
import { buildCanonicalUrl, toMetaDescription } from "@/shared/lib/seo";
import { FilterPage } from "@/widgets/filter/ui/FilterPage";
import type { FilterOption } from "@/widgets/filter/ui/types";

type FilterSearchParams = {
  genre?: string;
  country?: string;
  year?: string;
  type?: string;
  sort?: string;
  page?: string;
  q?: string;
};

const SORT_LABELS: Record<string, string> = {
  new: "Mới nhất",
  updated: "Mới cập nhật",
  popular: "Lượt xem",
};

const TYPE_LABELS: Record<string, string> = {
  single: "Phim lẻ",
  series: "Phim bộ",
  "1": "Phim lẻ",
  "2": "Phim bộ",
};

const DEFAULT_API_BASE = "http://localhost:3000";

function dedupeMovies(movies: Movie[]) {
  const seen = new Set<string>();
  return movies.filter((movie) => {
    const key = movie.id;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function getApiBaseUrl() {
  const envBase =
    process.env.NEXT_PUBLIC_API_URL ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.SITE_URL ??
    DEFAULT_API_BASE;
  return envBase.endsWith("/") ? envBase.slice(0, -1) : envBase;
}

function normalizeTypeParam(typeParam: string | undefined) {
  if (!typeParam) return "";
  if (typeParam === "1") return "single";
  if (typeParam === "2") return "series";
  if (typeParam === "single" || typeParam === "series") return typeParam;
  return "";
}

function normalizeSortParam(sortParam: string | undefined) {
  if (sortParam === "updated") return "updated";
  if (sortParam === "popular") return "popular";
  if (sortParam === "new") return "new";
  return "new";
}

async function fetchMovies(searchParams?: FilterSearchParams) {
  const params = searchParams ?? {};
  const page = params.page ? Number(params.page) : 1;
  const type = normalizeTypeParam(params.type);
  const sort = normalizeSortParam(params.sort);
  const urlParams = new URLSearchParams();
  if (params.q) urlParams.set("q", params.q);
  if (params.genre) urlParams.set("genre", params.genre);
  if (params.country) urlParams.set("country", params.country);
  if (params.year) urlParams.set("year", params.year);
  if (type) urlParams.set("type", type);
  if (sort) urlParams.set("sort", sort);
  urlParams.set("page", String(page));
  urlParams.set("limit", "20");

  const base = getApiBaseUrl();
  const response = await fetch(`${base}/movies?${urlParams.toString()}`, {
    cache: "no-store",
  });
  if (!response.ok) return { movies: [] as Movie[], total: 0, pageCount: 1 };
  const json = (await response.json()) as {
    data?: LocalMovieItem[];
    meta?: { total?: number; totalPages?: number };
  };
  const movies = (json.data ?? [])
    .filter((item) => item.is_active !== false)
    .map((item, index) => mapLocalMovieToMovie(item, index));
  return {
    movies: dedupeMovies(movies),
    total: json.meta?.total ?? movies.length,
    pageCount: json.meta?.totalPages ?? 1,
  };
}

export default async function FilterPageRoute({
  searchParams,
}: {
  searchParams?: FilterSearchParams;
}) {
  const { movies, total, pageCount } = await fetchMovies(searchParams);

  const { genreOptions, countryOptions } = await getFilterOptions();
  const itemListJsonLd = buildItemListJsonLd(movies);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd();

  return (
    <>
      {itemListJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
        />
      )}
      {breadcrumbJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
      )}
      <FilterPage
        movies={movies}
        genreOptions={genreOptions}
        countryOptions={countryOptions}
        initialTotal={total}
        initialPageCount={pageCount}
      />
    </>
  );
}

const getFilterOptions = cache(async () => {
  try {
    const base = getApiBaseUrl();
    const response = await fetch(`${base}/menu`, { cache: "no-store" });
    if (!response.ok) return { genreOptions: [], countryOptions: [] };
    const json = (await response.json()) as {
      genres?: Array<{ id?: string; name?: string; slug?: string }>;
      countries?: Array<{ id?: string; name?: string; slug?: string }>;
    };
    const genreOptions = (json.genres ?? []).map<FilterOption>((item) => ({
      label: item.name ?? "Unknown",
      value: item.slug ?? item.id ?? "",
      slug: item.slug,
    }));
    const countryOptions = (json.countries ?? []).map<FilterOption>((item) => ({
      label: item.name ?? "Unknown",
      value: item.slug ?? item.id ?? "",
      slug: item.slug,
    }));
    return { genreOptions, countryOptions };
  } catch {
    return { genreOptions: [], countryOptions: [] };
  }
});

function buildItemListJsonLd(movies: Movie[]) {
  if (movies.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Danh sách phim",
    itemListElement: movies.map((movie, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: movie.title,
      url: buildAbsoluteUrl(`/movie/${movie.slug ?? movie.id}`),
    })),
  };
}

function buildBreadcrumbJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Trang chủ",
        item: buildAbsoluteUrl("/"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Bộ lọc",
        item: buildAbsoluteUrl("/filter"),
      },
    ],
  };
}

async function resolveFilterLabel(
  value: string | undefined,
  options: FilterOption[],
  fallback: string
) {
  if (!value) return null;
  const match =
    options.find((option) => option.value === value) ??
    options.find((option) => option.slug === value);
  return match?.label ?? fallback;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams?: FilterSearchParams;
}): Promise<Metadata> {
  const params = searchParams ?? {};
  const canonicalParams: Record<string, string | undefined> = {
    genre: params.genre,
    country: params.country,
    year: params.year,
    type: params.type,
  };

  const { genreOptions, countryOptions } = await getFilterOptions();
  const genreLabel = await resolveFilterLabel(params.genre, genreOptions, "Thể loại");
  const countryLabel = await resolveFilterLabel(params.country, countryOptions, "Quốc gia");
  const normalizedType = normalizeTypeParam(params.type);
  const typeLabel = params.type ? (TYPE_LABELS[normalizedType || params.type] ?? "Loại phim") : null;
  const sortLabel = params.sort ? (SORT_LABELS[normalizeSortParam(params.sort)] ?? null) : null;

  const titleSegments = ["Bộ lọc phim"];
  if (typeLabel) titleSegments.push(typeLabel);
  if (genreLabel) titleSegments.push(genreLabel);
  if (countryLabel) titleSegments.push(countryLabel);
  if (params.year) titleSegments.push(params.year);

  const title = titleSegments.join(" • ");
  const description = toMetaDescription(
    `${title}. ${sortLabel ? `Sắp xếp: ${sortLabel}. ` : ""}${SITE_DESCRIPTION}`
  );

  const pageValue = params.page ? Number(params.page) : 1;
  const noindex = Boolean(params.q) || pageValue > 1 || Boolean(params.sort);

  return {
    title,
    description,
    alternates: {
      canonical: buildCanonicalUrl("/filter", canonicalParams),
    },
    robots: {
      index: !noindex,
      follow: true,
    },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: buildCanonicalUrl("/filter", canonicalParams),
    },
  };
}
