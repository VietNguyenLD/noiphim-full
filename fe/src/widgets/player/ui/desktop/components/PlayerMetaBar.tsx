"use client";

import type { Episode } from "@/widgets/player/model/types";

interface PlayerMetaBarProps {
  title: string;
  season: number;
  number: number;
  genres: string[];
  quality: string;
  audio: string;

  prevEpisode: Episode | null;
  nextEpisode: Episode | null;
  isSwitching: boolean;
  onEpisodeSelect: (ep: Episode) => void;
}

export function PlayerMetaBar({
  title,
  season,
  number,
  genres,
  quality,
  audio,
  prevEpisode,
  nextEpisode,
  isSwitching,
  onEpisodeSelect,
}: PlayerMetaBarProps) {
  return (
    <div className="flex items-center justify-between border-t border-white/5 bg-background-dark px-8 py-5">
      <div className="flex flex-col">
        <h1 className="flex items-center gap-3 text-xl font-bold tracking-tight text-white">
          {title}
        </h1>
        <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-white/40">
          S{season} E{number} • {genres.join(" • ")} • {quality} • {audio}
        </p>
      </div>

      <div className="hidden items-center gap-4 xl:flex">
        <button
          onClick={() => prevEpisode && onEpisodeSelect(prevEpisode)}
          disabled={!prevEpisode || isSwitching}
          className={`flex items-center gap-2 rounded-full border border-white/10 px-6 py-2.5 text-sm font-bold transition-all ${
            prevEpisode && !isSwitching
              ? "bg-white/5 hover:bg-white/10"
              : "cursor-not-allowed bg-white/5 opacity-40"
          }`}
        >
          <span className="material-symbols-outlined text-lg">skip_previous</span>
          Tập trước
        </button>

        <button
          onClick={() => nextEpisode && onEpisodeSelect(nextEpisode)}
          disabled={!nextEpisode || isSwitching}
          className={`flex items-center gap-2 rounded-full border border-white/10 px-6 py-2.5 text-sm font-bold transition-all ${
            nextEpisode && !isSwitching
              ? "bg-white/5 hover:bg-white/10"
              : "cursor-not-allowed bg-white/5 opacity-40"
          }`}
        >
          Tập tiếp theo
          <span className="material-symbols-outlined text-lg">skip_next</span>
        </button>
      </div>
    </div>
  );
}
