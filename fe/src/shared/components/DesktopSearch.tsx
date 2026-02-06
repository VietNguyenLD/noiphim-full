import { useMemo, useRef, useCallback } from "react";
import { useOnClickOutside } from "../hooks/useOnClickOutside";
import type { SearchItem } from "./SearchResults";
import { SearchResults } from "./SearchResults";

type DesktopSearchProps = {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  isSearchFocused: boolean;
  setIsSearchFocused: (value: boolean) => void;

  shouldShowDropdown: boolean; // bạn đang có logic này sẵn
  normalizedQuery: string;

  searchError: string | null;
  isSearching: boolean;
  searchResults: SearchItem[];
};

export function DesktopSearch({
  searchQuery,
  setSearchQuery,
  isSearchFocused,
  setIsSearchFocused,
  shouldShowDropdown,
  normalizedQuery,
  searchError,
  isSearching,
  searchResults,
}: DesktopSearchProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isOpen = shouldShowDropdown && isSearchFocused;

  const closeSearch = useCallback(() => {
    setIsSearchFocused(false);
  }, [setIsSearchFocused]);

  useOnClickOutside([rootRef as any], closeSearch, isOpen);

  const queryLabel = useMemo(() => {
    if (!normalizedQuery) return "Gợi ý tìm kiếm";
    return `Kết quả cho "${normalizedQuery}"`;
  }, [normalizedQuery]);

  return (
    <div ref={rootRef} className="relative hidden w-72 max-w-[320px] md:block lg:w-80">
      <div
        className={`flex h-10 items-center gap-2 rounded-full border bg-white/[0.06] px-4 transition-all ${
          isSearchFocused
            ? "border-white/25 ring-1 ring-primary/40 shadow-[0_8px_24px_-12px_rgba(238,43,52,0.6)]"
            : "border-white/10 hover:border-white/25"
        }`}
        onClick={() => inputRef.current?.focus()}
      >
        <span
          className={`material-symbols-outlined text-[20px] transition-colors ${
            isSearchFocused ? "text-primary" : "text-white/45"
          }`}
        >
          search
        </span>

        <input
          ref={inputRef}
          className="w-full border-none bg-transparent text-sm text-white/90 placeholder:text-white/35 outline-none focus:outline-none focus:ring-0"
          placeholder="Tìm kiếm phim, diễn viên, đạo diễn..."
          type="text"
          value={searchQuery}
          onFocus={() => setIsSearchFocused(true)}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        {searchQuery ? (
          <button
            type="button"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-white/45 transition-colors hover:bg-white/10 hover:text-white"
            onClick={() => {
              setSearchQuery("");
              inputRef.current?.focus();
            }}
            aria-label="Xóa tìm kiếm"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        ) : null}
      </div>

      {isOpen ? (
        <div
          className="absolute right-0 top-[calc(100%+10px)] w-[360px] rounded-2xl border border-white/10 bg-[#120d0d]/95 p-3 shadow-[0_20px_40px_-16px_rgba(0,0,0,0.8)] backdrop-blur-2xl"
          // không cần onMouseDown preventDefault nữa vì click outside đã handle
        >
          {!normalizedQuery ? (
            <div className="px-3 py-4 text-sm text-white/40">Nhập từ khóa để tìm kiếm phim.</div>
          ) : (
            <SearchResults
              queryLabel={queryLabel}
              searchError={searchError}
              isSearching={isSearching}
              results={searchResults}
              onSelect={closeSearch}
            />
          )}
        </div>
      ) : null}
    </div>
  );
}
