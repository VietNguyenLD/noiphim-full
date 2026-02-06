"use client";

import type { Episode } from "@/widgets/player/model/types";
import { EpisodeStatus } from "@/widgets/player/model/types";

interface EpisodeListItemProps {
  episode: Episode;
  isActive: boolean;
  onSelect: () => void;
}

export function EpisodeListItem({ episode, isActive, onSelect }: EpisodeListItemProps) {
  const isLocked = episode.status === EpisodeStatus.LOCKED;

  return (
    <div
      onClick={onSelect}
      className={`group flex cursor-pointer gap-4 rounded-lg p-3 transition-colors ${
        isActive ? "cursor-default border border-white/10 bg-white/5 shadow-xl" : "hover:bg-white/5"
      }`}
    >
      <div
        className={`relative aspect-video w-32 shrink-0 overflow-hidden rounded-md ${
          isActive ? "ring-2 ring-primary" : ""
        }`}
      >
        <img
          alt={episode.title}
          className={`h-full w-full object-cover transition-opacity ${
            episode.status === EpisodeStatus.WATCHED
              ? "opacity-40"
              : isActive
                ? "opacity-100"
                : "opacity-60"
          }`}
          src={episode.thumbnail}
        />

        {episode.status === EpisodeStatus.WATCHED ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="material-symbols-outlined fill-icon text-2xl text-white">
              check_circle
            </span>
          </div>
        ) : null}

        {isActive ? (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <span className="material-symbols-outlined fill-icon text-2xl text-primary animate-pulse">
              equalizer
            </span>
          </div>
        ) : null}

        {isLocked ? (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60">
            <span className="material-symbols-outlined text-white/50">lock</span>
          </div>
        ) : null}

        {!isActive && !isLocked && episode.status === EpisodeStatus.NEXT ? (
          <div className="absolute bottom-1 right-1 rounded bg-black/80 px-1 py-0.5 text-[9px] font-bold">
            {episode.duration}
          </div>
        ) : null}
      </div>

      <div className="min-w-0 flex flex-col justify-center">
        <h4
          className={`truncate text-sm transition-colors ${
            isActive ? "font-bold text-white" : "font-medium text-white/50 group-hover:text-white"
          }`}
        >
          {episode.title}
        </h4>
        <p
          className={`mt-1 text-[10px] font-bold uppercase tracking-wider ${isActive ? "text-primary" : "text-white/30"}`}
        >
          {episode.status}
        </p>
      </div>
    </div>
  );
}
