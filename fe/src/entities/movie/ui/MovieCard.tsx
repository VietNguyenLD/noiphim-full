"use client";

import Link from "next/link";
import type { Movie } from "@/entities/movie/model/types";
import { saveMovieDetailPayload } from "@/widgets/movie-detail/lib/persist";

type MovieCardProps = {
  movie: Movie;
};

export default function MovieCard({ movie }: MovieCardProps) {
  const movieSlug = movie.slug ?? movie.id;
  const detailHref = `/movie/${movieSlug}`;

  return (
    <Link
      href={detailHref}
      className="group flex w-40 shrink-0 flex-col gap-3 text-left transition-transform hover:-translate-y-1"
      onClick={() => saveMovieDetailPayload(movie)}
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-white/5 bg-surface-dark shadow-lg">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={movie.poster}
          alt={movie.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-80" />
        <div className="absolute left-2 top-2 rounded-md bg-primary px-2 py-1 text-[10px] font-black uppercase tracking-widest text-white">
          {movie.type === "series" ? "Series" : "Movie"}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <p className="line-clamp-2 text-sm font-bold text-white">{movie.title}</p>
        <p className="text-xs font-medium text-zinc-400">
          {movie.year} • ⭐ {movie.rating.toFixed(1)}
        </p>
      </div>
    </Link>
  );
}
