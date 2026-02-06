import type { ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { saveMovieDetailPayload } from "@/widgets/movie-detail/lib/persist";
import { useSearchDropdown } from "./useSearchDropdown";

export type SearchItem = {
  id: string;
  title: string;
  originalTitle: string;
  slug: string;
  year: number;
  rating: number;
  duration: string;
  description: string;
  type: "movie" | "series";
  quality: string;
  genres: string[];
  poster: string;
  backdrop: string;
};

type SearchResultsProps = {
  normalizedQuery: string;
  searchError: string | null;
  isSearching: boolean;
  searchResults: SearchItem[];
  onSelect?: () => void;
};

function SearchResults({
  normalizedQuery,
  searchError,
  isSearching,
  searchResults,
  onSelect,
}: SearchResultsProps) {
  const router = useRouter();
  return (
    <>
      <div className="px-2 py-2 text-xs font-semibold uppercase tracking-widest text-white/40">
        {normalizedQuery ? `Kết quả cho "${normalizedQuery}"` : "Gợi ý tìm kiếm"}
      </div>
      {!normalizedQuery ? (
        <div className="px-3 py-4 text-sm text-white/40">Nhập từ khóa để tìm kiếm phim.</div>
      ) : searchError ? (
        <div className="px-3 py-4 text-sm text-red-300">{searchError}</div>
      ) : isSearching ? (
        <div className="px-3 py-4 text-sm text-white/40">Đang tìm kiếm...</div>
      ) : searchResults.length === 0 ? (
        <div className="px-3 py-4 text-sm text-white/40">Không tìm thấy kết quả phù hợp.</div>
      ) : (
        <div className="space-y-1.5">
          {searchResults.map((item) => (
            <button
              key={item.id}
              type="button"
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-white/80 transition-colors hover:bg-white/5 hover:text-white"
              onClick={() => {
                saveMovieDetailPayload({
                  id: item.id,
                  title: item.title,
                  originalTitle: item.originalTitle || item.title,
                  slug: item.slug || item.id,
                  poster: item.poster,
                  backdrop: item.backdrop,
                  slider: item.backdrop,
                  year: item.year,
                  rating: item.rating,
                  duration: item.duration,
                  genres: item.genres,
                  description: item.description,
                  type: item.type,
                  resolution: item.quality,
                });
                onSelect?.();
                router.push(`/movie/${item.slug || item.id}`);
              }}
            >
              <div className="relative h-12 w-9 overflow-hidden rounded-md bg-white/10">
                {item.poster ? (
                  <img
                    src={item.poster}
                    alt={item.title}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-white/90">{item.title}</div>
                <div className="mt-0.5 text-xs text-white/40">
                  {item.year ? item.year : "N/A"}
                  {item.genres.length > 0 ? ` • ${item.genres[0]}` : ""}
                  {item.quality ? ` • ${item.quality.toUpperCase()}` : ""}
                </div>
              </div>
              <span className="material-symbols-outlined text-base text-white/30">north_west</span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}

type DesktopSearchProps = {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  normalizedQuery: string;
  searchError: string | null;
  isSearching: boolean;
  searchResults: SearchItem[];
};

export function DesktopSearch({
  searchQuery,
  setSearchQuery,
  normalizedQuery,
  searchError,
  isSearching,
  searchResults,
}: DesktopSearchProps) {
  const { containerRef, isOpen, open, close } = useSearchDropdown();
  const [isInputFocused, setIsInputFocused] = useState(false);

  const handleInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setSearchQuery(event.target.value);
      open();
    },
    [open, setSearchQuery]
  );

  const handleSelect = useCallback(() => {
    close();
  }, [close]);

  const shouldShowDropdown = isOpen;
  const showFocusStyle = isInputFocused;

  return (
    <div className="relative hidden w-72 max-w-[320px] md:block lg:w-80" ref={containerRef}>
      <div
        className={`flex h-10 items-center gap-2 rounded-full border bg-white/[0.06] px-4 transition-all ${
          showFocusStyle
            ? "border-white/25 ring-1 ring-primary/40 shadow-[0_8px_24px_-12px_rgba(238,43,52,0.6)]"
            : "border-white/10 hover:border-white/25"
        }`}
      >
        <span
          className={`material-symbols-outlined text-[20px] transition-colors ${
            showFocusStyle ? "text-primary" : "text-white/45"
          }`}
        >
          search
        </span>
        <input
          className="w-full border-none bg-transparent text-sm text-white/90 placeholder:text-white/35 outline-none focus:outline-none focus:ring-0"
          placeholder="Tìm kiếm phim, diễn viên, đạo diễn..."
          type="text"
          value={searchQuery}
          onChange={handleInputChange}
          onFocus={() => {
            setIsInputFocused(true);
            open();
          }}
          onBlur={() => setIsInputFocused(false)}
        />
        {searchQuery ? (
          <button
            type="button"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-white/45 transition-colors hover:bg-white/10 hover:text-white"
            onClick={() => {
              setSearchQuery("");
              close();
            }}
            aria-label="Xóa tìm kiếm"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        ) : null}
      </div>

      {shouldShowDropdown ? (
        <div
          className="absolute right-0 top-[calc(100%+10px)] w-[360px] rounded-2xl border border-white/10 bg-[#120d0d]/95 p-3 shadow-[0_20px_40px_-16px_rgba(0,0,0,0.8)] backdrop-blur-2xl"
          onMouseDown={(event) => event.preventDefault()}
        >
          <SearchResults
            normalizedQuery={normalizedQuery}
            searchError={searchError}
            isSearching={isSearching}
            searchResults={searchResults}
            onSelect={handleSelect}
          />
        </div>
      ) : null}
    </div>
  );
}

type MobileSearchPanelProps = {
  isOpen: boolean;
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  normalizedQuery: string;
  searchError: string | null;
  isSearching: boolean;
  searchResults: SearchItem[];
  onClose: () => void;
};

export function MobileSearchPanel({
  isOpen,
  searchQuery,
  setSearchQuery,
  normalizedQuery,
  searchError,
  isSearching,
  searchResults,
  onClose,
}: MobileSearchPanelProps) {
  if (!isOpen) return null;

  return (
    <div className="absolute left-0 right-0 top-full z-[120] border-b border-white/5 bg-background-dark/95 px-4 py-4 backdrop-blur-md md:hidden">
      <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2">
        <span className="material-symbols-outlined text-[20px] text-primary">search</span>
        <input
          className="w-full border-none bg-transparent text-sm text-white/90 placeholder:text-white/35 outline-none focus:outline-none focus:ring-0"
          placeholder="Tìm kiếm phim, diễn viên, đạo diễn..."
          type="text"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          autoFocus
        />
        {searchQuery ? (
          <button
            type="button"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-white/45 transition-colors hover:bg-white/10 hover:text-white"
            onClick={() => setSearchQuery("")}
            aria-label="Xóa tìm kiếm"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        ) : null}
      </div>
      <div className="mt-3 rounded-2xl border border-white/10 bg-[#120d0d]/95 p-3 shadow-[0_16px_32px_-18px_rgba(0,0,0,0.8)] backdrop-blur-2xl">
        <SearchResults
          normalizedQuery={normalizedQuery}
          searchError={searchError}
          isSearching={isSearching}
          searchResults={searchResults}
          onSelect={onClose}
        />
      </div>
      <div className="mt-3 flex justify-end">
        <button
          type="button"
          className="rounded-full border border-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white/70"
          onClick={onClose}
        >
          Đóng
        </button>
      </div>
    </div>
  );
}
