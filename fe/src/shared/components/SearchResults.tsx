import Link from "next/link";
import { saveMovieDetailPayload } from "@/widgets/movie-detail/lib/persist";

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
  queryLabel: string;
  searchError: string | null;
  isSearching: boolean;
  results: SearchItem[];
  onSelect?: () => void;
};

export function SearchResults({
  queryLabel,
  searchError,
  isSearching,
  results,
  onSelect,
}: SearchResultsProps) {
  return (
    <>
      <div className="px-2 py-2 text-xs font-semibold uppercase tracking-widest text-white/40">
        {queryLabel}
      </div>

      {searchError ? (
        <div className="px-3 py-4 text-sm text-red-300">{searchError}</div>
      ) : isSearching ? (
        <div className="px-3 py-4 text-sm text-white/40">Đang tìm kiếm...</div>
      ) : results.length === 0 ? (
        <div className="px-3 py-4 text-sm text-white/40">Không tìm thấy kết quả phù hợp.</div>
      ) : (
        <div className="space-y-1.5">
          {results.map((item) => (
            <Link
              key={item.id}
              href={`/movie/${item.slug || item.id}`}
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
                onSelect?.(); // đóng dropdown/search
              }}
            >
              <div className="relative h-12 w-9 overflow-hidden rounded-md bg-white/10">
                {item.poster ? (
                  <img
                    src={item.poster}
                    alt={item.title}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    decoding="async"
                    draggable={false}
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
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
