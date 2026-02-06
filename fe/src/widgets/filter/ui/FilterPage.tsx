"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState, useEffect, useRef, useCallback } from "react";
import type { Movie } from "@/entities/movie/model/types";
import type { LocalMovieItem } from "@/entities/movie/lib/localMovie";
import { mapLocalMovieToMovie } from "@/entities/movie/lib/localMovie";
import { FilterHeader } from "@/widgets/filter/ui/FilterHeader";
import { FilterResults } from "@/widgets/filter/ui/FilterResults";
import { FilterSection } from "@/widgets/filter/ui/FilterSection";
import type { FilterOption, FilterState } from "@/widgets/filter/ui/types";

type FilterPageProps = {
  movies: Movie[];
  genreOptions: FilterOption[];
  countryOptions: FilterOption[];
  initialTotal: number;
  initialPageCount: number;
};

const DEFAULT_FILTERS: FilterState = {
  genre: "all",
  country: "all",
  year: "Tất cả năm",
  status: "Tất cả",
  sort: "Mới nhất",
};

const TYPES = ["Tất cả", "Phim lẻ", "Phim bộ"];
const SORTS = ["Mới nhất", "Mới cập nhật", "Điểm IMDb", "Lượt xem"];

const DEFAULT_API_BASE = "http://localhost:3000";

export function FilterPage({
  movies,
  genreOptions,
  countryOptions,
  initialTotal,
  initialPageCount,
}: FilterPageProps) {
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [displayMovies, setDisplayMovies] = useState<Movie[]>(movies);
  const [totalCount, setTotalCount] = useState(initialTotal);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageCount, setPageCount] = useState(initialPageCount);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const genres = useMemo(
    () => [{ label: "Tất cả thể loại", value: "all" }, ...genreOptions],
    [genreOptions]
  );

  const countries = useMemo(
    () => [{ label: "Tất cả quốc gia", value: "all" }, ...countryOptions],
    [countryOptions]
  );

  const years = useMemo(() => {
    const all = new Set<number>();
    movies.forEach((movie) => all.add(movie.year));
    const sorted = Array.from(all)
      .sort((a, b) => b - a)
      .map(String);
    return ["Tất cả năm", ...sorted];
  }, [movies]);

  const handleFilterChange = (key: keyof FilterState, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const removeFilter = (key: keyof FilterState) => {
    setFilters((prev) => ({ ...prev, [key]: DEFAULT_FILTERS[key] }));
  };

  const clearAllFilters = () => setFilters(DEFAULT_FILTERS);

  const getApiBaseUrl = () => {
    const envBase =
      process.env.NEXT_PUBLIC_API_URL ??
      process.env.NEXT_PUBLIC_SITE_URL ??
      process.env.SITE_URL ??
      DEFAULT_API_BASE;
    return envBase.endsWith("/") ? envBase.slice(0, -1) : envBase;
  };

  const normalizeTypeParam = (typeParam: string | null) => {
    if (!typeParam) return "";
    if (typeParam === "1") return "single";
    if (typeParam === "2") return "series";
    if (typeParam === "single" || typeParam === "series") return typeParam;
    return "";
  };

  const normalizeSortParam = (sortLabel: string) => {
    if (sortLabel === "Mới cập nhật") return "updated";
    if (sortLabel === "Lượt xem") return "popular";
    if (sortLabel === "Điểm IMDb") return "popular";
    return "new";
  };

  useEffect(() => {
    const genreParam = searchParams.get("genre");
    const countryParam = searchParams.get("country");
    const yearParam = searchParams.get("year");
    const typeParam = searchParams.get("type");

    const findOptionByParam = (param: string | null, options: FilterOption[]) => {
      if (!param) return null;
      return (
        options.find((option) => option.slug === param) ??
        options.find((option) => option.value === param) ??
        null
      );
    };

    const nextGenre = findOptionByParam(genreParam, genres);
    const nextCountry = findOptionByParam(countryParam, countries);
    const nextYear = yearParam && years.includes(yearParam) ? yearParam : null;
    const normalizedType = normalizeTypeParam(typeParam);
    const nextType =
      normalizedType === "single" ? "Phim lẻ" : normalizedType === "series" ? "Phim bộ" : null;

    if (nextGenre || nextCountry || nextYear || nextType) {
      setFilters((prev) => ({
        ...prev,
        genre: nextGenre?.value ?? prev.genre,
        country: nextCountry?.value ?? prev.country,
        year: nextYear ?? prev.year,
        status: nextType ?? prev.status,
      }));
    }
  }, [searchParams, genres, countries, years]);

  useEffect(() => {
    const controller = new AbortController();
    const typeParam = normalizeTypeParam(searchParams.get("type"));
    const selectedType =
      filters.status === "Phim lẻ" ? "single" : filters.status === "Phim bộ" ? "series" : "";
    const typeValue = selectedType || typeParam;

    const params = new URLSearchParams();
    const sortValue = normalizeSortParam(filters.sort);
    params.set("page", "1");
    params.set("limit", "20");
    params.set("sort", sortValue);
    if (filters.genre !== "all") params.set("genre", filters.genre);
    if (filters.country !== "all") params.set("country", filters.country);
    if (filters.year !== "Tất cả năm") params.set("year", filters.year);
    if (typeValue) params.set("type", typeValue);
    const qParam = searchParams.get("q");
    if (qParam) params.set("q", qParam);

    const fetchFiltered = async () => {
      try {
        const base = getApiBaseUrl();
        const response = await fetch(`${base}/movies?${params.toString()}`, {
          signal: controller.signal,
        });
        const json = (await response.json()) as {
          data?: LocalMovieItem[];
          meta?: { total?: number; totalPages?: number };
        };
        if (response.ok) {
          const mapped = (json.data ?? [])
            .filter((item) => item.is_active !== false)
            .map((item, index) => mapLocalMovieToMovie(item, index));
          setDisplayMovies(mapped);
          setTotalCount(json.meta?.total ?? mapped.length);
          setCurrentPage(1);
          setPageCount(json.meta?.totalPages ?? 1);
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
      } finally {
        // no-op
      }
    };

    void fetchFiltered();
    return () => controller.abort();
  }, [filters, searchParams]);

  const hasMore = currentPage < pageCount;

  const handleLoadMore = useCallback(async () => {
    if (isLoadingMore || currentPage >= pageCount) return;
    setIsLoadingMore(true);
    const nextPage = currentPage + 1;

    const typeParam = normalizeTypeParam(searchParams.get("type"));
    const selectedType =
      filters.status === "Phim lẻ" ? "single" : filters.status === "Phim bộ" ? "series" : "";
    const typeValue = selectedType || typeParam;
    const params = new URLSearchParams();
    const sortValue = normalizeSortParam(filters.sort);
    params.set("page", String(nextPage));
    params.set("limit", "20");
    params.set("sort", sortValue);
    if (filters.genre !== "all") params.set("genre", filters.genre);
    if (filters.country !== "all") params.set("country", filters.country);
    if (filters.year !== "Tất cả năm") params.set("year", filters.year);
    if (typeValue) params.set("type", typeValue);
    const qParam = searchParams.get("q");
    if (qParam) params.set("q", qParam);

    try {
      const base = getApiBaseUrl();
      const response = await fetch(`${base}/movies?${params.toString()}`);
      const json = (await response.json()) as {
        data?: LocalMovieItem[];
      };
      if (response.ok) {
        const mapped = (json.data ?? [])
          .filter((item) => item.is_active !== false)
          .map((item, index) => mapLocalMovieToMovie(item, index));
        setDisplayMovies((prev) => [...prev, ...mapped]);
        setCurrentPage(nextPage);
      }
    } finally {
      setIsLoadingMore(false);
    }
  }, [isLoadingMore, currentPage, pageCount, filters, searchParams]);

  useEffect(() => {
    if (!loadMoreRef.current || !hasMore) return;
    const target = loadMoreRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void handleLoadMore();
        }
      },
      { rootMargin: "200px 0px" }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [handleLoadMore, hasMore]);

  const selectedGenreLabel =
    genres.find((option) => option.value === filters.genre)?.label ?? "Tất cả thể loại";
  const selectedCountryLabel =
    countries.find((option) => option.value === filters.country)?.label ?? "Tất cả quốc gia";

  return (
    <main className="flex-grow max-w-[1440px] mx-auto w-full px-6 py-8">
      <FilterHeader filters={filters} title={selectedGenreLabel} total={displayMovies.length} />

      <FilterSection
        filters={filters}
        genres={genres}
        countries={countries}
        selectedGenreLabel={selectedGenreLabel}
        selectedCountryLabel={selectedCountryLabel}
        years={years}
        statuses={TYPES}
        sorts={SORTS}
        onFilterChange={handleFilterChange}
        onRemoveFilter={removeFilter}
        onClearAll={clearAllFilters}
      />

      <FilterResults
        movies={displayMovies}
        total={totalCount}
        hasMore={hasMore}
        isLoading={isLoadingMore}
        onLoadMore={handleLoadMore}
      />
      <div ref={loadMoreRef} />
    </main>
  );
}
