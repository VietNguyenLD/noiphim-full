"use client";

import { cleanTitle } from "@/shared/utils";
import type { Episode } from "@/widgets/player/model/types";
import { EpisodeStatus } from "@/widgets/player/model/types";

interface MobileEpisodeCardProps {
  item: Episode;
  isActive: boolean;
  onClick: () => void;
}

export function MobileEpisodeCard({ item, isActive, onClick }: MobileEpisodeCardProps) {
  const isLocked = item.status === EpisodeStatus.LOCKED;

  return (
    <div onClick={onClick} className="group w-64 flex-shrink-0 cursor-pointer">
      <div
        className={`relative mb-2 aspect-video overflow-hidden rounded-xl transition-all ${
          isActive ? "ring-2 ring-primary ring-offset-4 ring-offset-background-dark" : ""
        }`}
      >
        <img
          alt={item.title}
          className={`h-full w-full object-cover transition-all ${
            item.status === EpisodeStatus.WATCHED ? "grayscale opacity-50" : ""
          } group-hover:grayscale-0 group-hover:opacity-100`}
          src={item.thumbnail}
        />
        <div
          className={`absolute inset-0 flex items-center justify-center transition-opacity ${
            isActive ? "bg-primary/10 opacity-100" : "opacity-0 group-hover:opacity-100"
          }`}
        >
          <span
            className={`material-symbols-outlined text-4xl ${
              isActive ? "fill-icon text-primary" : "text-white"
            }`}
          >
            play_circle
          </span>
        </div>

        {isLocked ? (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <span className="material-symbols-outlined text-white/50">lock</span>
          </div>
        ) : null}

        {!isLocked ? (
          <div
            className={`absolute bottom-2 right-2 rounded px-1.5 py-0.5 text-[10px] font-bold ${
              isActive ? "bg-primary" : "bg-black/80"
            }`}
          >
            {isActive ? "ĐANG PHÁT" : item.duration}
          </div>
        ) : null}

        {item.progress && !isLocked ? (
          <div className="absolute bottom-0 left-0 h-1 w-full bg-white/30">
            <div className="h-full bg-white/60" style={{ width: `${item.progress}%` }}></div>
          </div>
        ) : null}
      </div>

      <p
        className={`mb-1 text-xs font-bold uppercase transition-colors ${
          isActive ? "text-primary" : "text-white/40"
        }`}
      >
        {cleanTitle(item.title)}
      </p>
    </div>
  );
}
