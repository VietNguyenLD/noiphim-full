import type { Movie } from "@/entities/movie/model/types";
import MovieCard from "@/entities/movie/ui/MovieCard";

type FilterResultsProps = {
  movies: Movie[];
  total: number;
  hasMore: boolean;
  isLoading: boolean;
  onLoadMore: () => void;
};

export function FilterResults({
  movies,
  total,
  hasMore,
  isLoading,
  onLoadMore,
}: FilterResultsProps) {
  return (
    <>
      {movies.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center">
          <span className="material-symbols-outlined text-6xl text-white/20 mb-4">search_off</span>
          <p className="text-white/40 font-bold">Không tìm thấy phim phù hợp với bộ lọc của bạn.</p>
        </div>
      )}

      <div className="mt-16 flex flex-col items-center gap-4">
        {hasMore ? (
          <>
            <div className="md:hidden text-xs font-bold uppercase tracking-[0.2em] text-white/30">
              {isLoading ? "Đang tải..." : "Cuộn để tải thêm"}
            </div>
            <button
              onClick={onLoadMore}
              disabled={isLoading}
              className="hidden md:flex items-center gap-3 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-primary px-10 py-3 rounded-full font-bold transition-all group disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-primary group-hover:rotate-180 transition-transform duration-500">
                {isLoading ? "sync" : "progress_activity"}
              </span>
              <span>{isLoading ? "Đang tải..." : "Xem thêm phim"}</span>
            </button>
          </>
        ) : null}
        <p className="text-xs text-white/30 uppercase tracking-[0.2em]">
          Đã hiển thị {movies.length} trên {total} phim
        </p>
      </div>
    </>
  );
}
