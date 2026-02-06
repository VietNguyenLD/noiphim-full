"use client";

import type { Episode } from "@/widgets/player/model/types";
import { EpisodeListItem } from "./EpisodeListItem";

interface EpisodeSidebarProps {
  episodes: Episode[];
  currentEpisodeId: string;
  onEpisodeSelect: (ep: Episode) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

export function EpisodeSidebar({
  episodes,
  currentEpisodeId,
  onEpisodeSelect,
  searchQuery,
  setSearchQuery,
}: EpisodeSidebarProps) {
  return (
    <aside className="flex w-[400px] flex-col border-l border-white/5 bg-sidebar-bg">
      <div className="border-b border-white/5 bg-background-dark/50 p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold tracking-tight">Danh sách tập</h3>
          <span className="rounded bg-white/5 px-2 py-0.5 text-[10px] font-bold uppercase text-white/60">
            Phần 1
          </span>
        </div>

        <div className="relative">
          <input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="w-full rounded-lg border border-transparent bg-white/5 py-2 pl-9 text-sm text-white/90 placeholder:text-white/30 outline-none transition focus:border-primary/60 focus:ring-2 focus:ring-primary/40"
            placeholder="Tìm kiếm tập..."
            type="text"
          />
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-lg text-white/30">
            search
          </span>
        </div>
      </div>

      <div className="custom-scrollbar flex-1 space-y-1 overflow-y-auto p-2">
        {episodes.map((episode) => (
          <EpisodeListItem
            key={episode.id}
            episode={episode}
            isActive={episode.id === currentEpisodeId}
            onSelect={() => onEpisodeSelect(episode)}
          />
        ))}
      </div>

      <div className="border-t border-white/5 bg-background-dark/30 p-6">{/* reserved */}</div>
    </aside>
  );
}
