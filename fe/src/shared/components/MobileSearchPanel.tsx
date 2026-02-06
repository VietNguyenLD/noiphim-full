import { useMemo } from "react";
import type { SearchItem } from "./SearchResults";
import { SearchResults } from "./SearchResults";

type MobileSearchPanelProps = {
  isOpen: boolean;
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  setIsSearchFocused: (value: boolean) => void;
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
  setIsSearchFocused,
  normalizedQuery,
  searchError,
  isSearching,
  searchResults,
  onClose,
}: MobileSearchPanelProps) {
  const queryLabel = useMemo(() => {
    if (!normalizedQuery) return "Gợi ý tìm kiếm";
    return `Kết quả cho "${normalizedQuery}"`;
  }, [normalizedQuery]);

  if (!isOpen) return null;

  return (
    <div className="absolute left-0 right-0 top-full z-[120] md:hidden">
      {/* overlay click để đóng */}
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative border-b border-white/5 bg-background-dark/95 px-4 py-4 backdrop-blur-md">
        <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2">
          <span className="material-symbols-outlined text-[20px] text-primary">search</span>
          <input
            className="w-full border-none bg-transparent text-sm text-white/90 placeholder:text-white/35 outline-none focus:outline-none focus:ring-0"
            placeholder="Tìm kiếm phim, diễn viên, đạo diễn..."
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setIsSearchFocused(true)}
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
          {!normalizedQuery ? (
            <div className="px-3 py-4 text-sm text-white/40">Nhập từ khóa để tìm kiếm phim.</div>
          ) : (
            <SearchResults
              queryLabel={queryLabel}
              searchError={searchError}
              isSearching={isSearching}
              results={searchResults}
              onSelect={onClose}
            />
          )}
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
    </div>
  );
}
