/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { textToSlug } from "@/shared/utils";
import type { RelatedMovie } from "@/widgets/movie-detail/model/types";

interface RelatedMoviesProps {
  movies: RelatedMovie[];
}

export function RelatedMovies({ movies }: RelatedMoviesProps) {
  return (
    <section className="mx-auto max-w-7xl border-t border-white/5 px-6 py-12 lg:px-12">
      <div className="mb-8 flex items-center justify-between">
        <h3 className="text-2xl font-bold">Có thể bạn sẽ thích</h3>
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded-full border border-white/10 p-2 transition-all hover:bg-white/5"
            aria-label="Previous"
          >
            <span className="material-symbols-outlined">chevron_left</span>
          </button>
          <button
            type="button"
            className="rounded-full border border-white/10 p-2 transition-all hover:bg-white/5"
            aria-label="Next"
          >
            <span className="material-symbols-outlined">chevron_right</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 md:grid-cols-4 lg:grid-cols-6">
        {movies.map((movie) => {
          const playHref = `/play/${textToSlug(movie.title) ?? movie.id}?view=player`;
          return (
            <Link href={playHref} key={movie.id}>
              <div className="group cursor-pointer">
                <div className="relative mb-3 aspect-2/3 overflow-hidden rounded-xl">
                  <img
                    alt={movie.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    src={movie.poster}
                  />
                  <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 via-transparent to-transparent p-4 opacity-0 transition-opacity group-hover:opacity-100">
                    <div className="mb-2 flex items-center gap-1 text-xs font-bold text-yellow-400">
                      <span className="material-symbols-outlined fill-1 text-xs">star</span>
                      {movie.rating}
                    </div>
                    <button
                      type="button"
                      className="w-full rounded-lg bg-primary py-2 text-[10px] font-bold uppercase tracking-wider shadow-lg shadow-primary/20"
                    >
                      Xem ngay
                    </button>
                  </div>
                </div>
                <h4 className="truncate text-sm font-bold transition-colors group-hover:text-primary">
                  {movie.title}
                </h4>
                <p className="text-xs text-muted">
                  {movie.year} • {movie.genre}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
