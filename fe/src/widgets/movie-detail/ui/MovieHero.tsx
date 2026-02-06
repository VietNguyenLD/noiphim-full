/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { MovieDetail } from "@/widgets/movie-detail/model/types";

interface MovieHeroProps {
  movie: MovieDetail;
}

export function MovieHero({ movie }: MovieHeroProps) {
  const playHref = `/play/${movie.slug ?? movie.id}?view=player`;

  return (
    <section className="relative flex min-h-[520px] w-full items-center overflow-hidden lg:h-[90vh]">
      <div className="absolute inset-0 z-0">
        <div
          className="absolute inset-0 scale-105 bg-cover bg-center blur-2xl opacity-50"
          style={{ backgroundImage: `url("${movie.backdropUrl}")` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background-dark via-background-dark/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-background-dark via-transparent to-transparent" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-end gap-10 px-6 pb-10 pt-24 md:flex-row md:items-center md:pt-0 lg:px-12">
        <div className="w-full space-y-2 md:hidden">
          <span className="inline-flex rounded bg-primary/20 px-2 py-0.5 text-[10px] font-bold uppercase text-primary">
            Phổ biến
          </span>
          <h2 className="text-4xl font-bold leading-tight">{movie.title}</h2>
        </div>

        <Link href={playHref}>
          {" "}
          <div className="group relative w-48 shrink-0 overflow-hidden rounded-xl border border-white/10 shadow-2xl shadow-black md:w-72 lg:w-80">
            <img
              alt={movie.title}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              src={movie.posterUrl}
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/20 md:hidden">
              <button className="flex size-16 items-center justify-center rounded-full bg-primary/90 shadow-xl">
                <span className="material-symbols-outlined fill-1 text-4xl text-white">
                  play_arrow
                </span>
              </button>
            </div>
          </div>
        </Link>

        <div className="flex-1 space-y-6">
          <div className="hidden md:block">
            <h2 className="text-4xl font-bold md:text-5xl lg:text-6xl">{movie.title}</h2>
            <h3 className="text-xl font-medium italic text-muted md:text-2xl">
              {movie.originalTitle}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm font-medium md:text-base">
            <span className="flex items-center gap-1 text-yellow-400">
              <span className="material-symbols-outlined fill-1 text-xl">star</span>
              <span className="text-white">{movie.rating}</span>
            </span>
            <span className="h-1 w-1 rounded-full bg-muted" />
            <span className="text-white">{movie.year}</span>
            <span className="h-1 w-1 rounded-full bg-muted" />
            <span className="text-white">{movie.duration}</span>
            <span className="hidden h-1 w-1 rounded-full bg-muted sm:inline" />
            <span className="hidden text-white sm:inline">{movie.country}</span>
            <span className="rounded border border-white/20 bg-white/10 px-2 py-0.5 text-xs font-bold">
              {movie.pgRating}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {movie.genres.map((genre) => (
              <button
                key={genre}
                type="button"
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold transition-all hover:border-primary/50 hover:bg-primary/20"
              >
                {genre}
              </button>
            ))}
          </div>

          <div className="max-w-2xl">
            <p className="line-clamp-3 text-sm leading-relaxed text-white/80 md:text-base">
              {movie.description}
            </p>
            <button type="button" className="mt-2 text-sm font-bold text-primary hover:underline">
              Xem thêm
            </button>
          </div>

          <div className="hidden flex-wrap gap-4 pt-4 md:flex">
            <Link
              href={playHref}
              className="flex items-center gap-2 rounded-full bg-primary px-8 py-3.5 font-bold text-white shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95"
            >
              <span className="material-symbols-outlined fill-1">play_arrow</span>
              XEM NGAY
            </Link>
            <button
              type="button"
              className="flex items-center gap-2 rounded-full bg-white/10 px-6 py-3.5 font-semibold transition-all hover:bg-white/20"
            >
              <span className="material-symbols-outlined">add</span>
              Yêu Thích
            </button>
            <button
              type="button"
              className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 transition-all hover:bg-white/20"
            >
              <span className="material-symbols-outlined">share</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
