"use client";

import type { Episode } from "@/widgets/player/model/types";
import { MobileEpisodeCard } from "./MobileEpisodeCard";

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  episodes: Episode[];
  activeEpisodeId: string;
  onSelectEpisode: (ep: Episode) => void;
}

export function MobileDrawer({
  isOpen,
  onClose,
  episodes,
  activeEpisodeId,
  onSelectEpisode,
}: MobileDrawerProps) {
  return (
    <div
      className={`absolute bottom-0 left-0 right-0 z-20 border-t border-white/10 bg-background-dark/95 px-6 pb-8 pt-4 backdrop-blur-xl transition-transform duration-500 ${
        isOpen ? "translate-y-0" : "translate-y-[100%]"
      }`}
    >
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-bold">Danh sách tập</h2>
          <span className="rounded-full bg-primary/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
            Phần 1
          </span>
        </div>
        <button onClick={onClose} className="text-white/60 hover:text-white">
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>

      <div className="no-scrollbar flex gap-4 overflow-x-auto pb-4">
        {episodes.map((item) => (
          <MobileEpisodeCard
            key={item.id}
            item={item}
            isActive={item.id === activeEpisodeId}
            onClick={() => onSelectEpisode(item)}
          />
        ))}
      </div>
    </div>
  );
}
