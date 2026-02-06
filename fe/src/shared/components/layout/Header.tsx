"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { NavMenu, type MenuGroups } from "@/shared/components/layout/HeaderMenu";
import {
  DesktopSearch,
  MobileSearchPanel,
  type SearchItem,
} from "@/shared/components/layout/HeaderSearch";

type HeaderProps = MenuGroups;

const DEFAULT_API_BASE = "http://localhost:3000";

type ApiMovieItem = {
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
  rating_avg?: string | number | null;
  is_active?: boolean;
};

type ApiSearchResponse = {
  data?: ApiMovieItem[];
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

function getApiBaseUrl() {
  const envBase =
    process.env.NEXT_PUBLIC_API_URL ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.SITE_URL ??
    DEFAULT_API_BASE;
  return envBase.endsWith("/") ? envBase.slice(0, -1) : envBase;
}

function stripHtml(value: string | undefined | null) {
  if (!value) return "";
  return value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function truncate(value: string, max = 160) {
  if (value.length <= max) return value;
  return `${value.slice(0, max).trimEnd()}…`;
}

export function Header({ genres, countries, movies }: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchItem[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);
  const normalizedQuery = useMemo(() => searchQuery.trim(), [searchQuery]);

  useEffect(() => {
    if (!normalizedQuery) {
      setSearchResults([]);
      setSearchError(null);
      setIsSearching(false);
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(async () => {
      try {
        setIsSearching(true);
        setSearchError(null);
        const base = getApiBaseUrl();
        const response = await fetch(
          `${base}/movies?q=${encodeURIComponent(normalizedQuery)}&page=1&limit=5`,
          { signal: controller.signal }
        );
        if (!response.ok) {
          throw new Error("Search failed");
        }
        const data = (await response.json()) as ApiSearchResponse;
        const items = (data.data ?? [])
          .filter((item) => item.is_active !== false)
          .map((item, index) => {
            const yearValue =
              typeof item.year === "string" ? parseInt(item.year, 10) : item.year ?? 0;
            const ratingValue =
              typeof item.rating_avg === "string"
                ? parseFloat(item.rating_avg)
                : Number(item.rating_avg ?? 0);
            const durationValue =
              typeof item.duration_min === "string"
                ? parseInt(item.duration_min, 10)
                : item.duration_min ?? 0;
            return {
              id: item.id ?? `search-${index}`,
              title: item.title ?? "Untitled",
              originalTitle: item.original_title ?? "",
              slug: item.slug ?? "",
              year: Number.isFinite(yearValue) ? yearValue : 0,
              rating: Number.isFinite(ratingValue) ? ratingValue : 0,
              duration: durationValue > 0 ? `${durationValue}m` : "Đang cập nhật",
              description: truncate(stripHtml(item.plot), 160),
              type: item.type === "series" ? "series" : "movie",
              quality: item.quality ?? "",
              genres: [],
              poster: item.poster_url ?? "",
              backdrop: item.backdrop_url ?? item.poster_url ?? "",
            };
          });
        setSearchResults(items);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setSearchError("Không thể tìm kiếm lúc này.");
      } finally {
        setIsSearching(false);
      }
    }, 350);

    return () => {
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, [normalizedQuery]);

  return (
    <header className="sticky top-0 z-[100] flex h-18 items-center gap-6 border-b border-white/5 bg-background-dark/95 px-4 backdrop-blur-md md:px-12">
      <Link href="/" className="group flex items-center gap-2 outline-none shrink-0">
        <Image
          src="/logo.png"
          alt="Nồi Phim"
          width={90}
          height={60}
          priority
          className="w-auto object-contain"
        />
      </Link>

      <div className="flex flex-1 items-center gap-6">
        <DesktopSearch
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          normalizedQuery={normalizedQuery}
          searchError={searchError}
          isSearching={isSearching}
          searchResults={searchResults}
        />
        <NavMenu genres={genres} countries={countries} movies={movies} />
      </div>

      <div className="ml-auto flex items-center gap-3 shrink-0">
        <button
          type="button"
          className="flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-gray-300 transition-colors hover:border-white/20 hover:bg-white/10 hover:text-white md:hidden"
          aria-label="Mở tìm kiếm"
          onClick={() => setIsMobileSearchOpen(true)}
        >
          <span className="material-symbols-outlined text-xl">search</span>
        </button>
        <button type="button" className="group flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/5 transition-colors group-hover:bg-primary">
            <span className="material-symbols-outlined text-xl text-gray-300 group-hover:text-white">
              person
            </span>
          </div>
        </button>
      </div>

      <MobileSearchPanel
        isOpen={isMobileSearchOpen}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        normalizedQuery={normalizedQuery}
        searchError={searchError}
        isSearching={isSearching}
        searchResults={searchResults}
        onClose={() => {
          setIsMobileSearchOpen(false);
        }}
      />
    </header>
  );
}
