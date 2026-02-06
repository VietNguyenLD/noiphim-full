"use client";

import { useMemo } from "react";
import type { Episode } from "@/widgets/player/model/types";
import { EpisodeStatus } from "@/widgets/player/model/types";

export function useEpisodeNavigation(episodes: Episode[], currentEpisodeId: string) {
  return useMemo(() => {
    const total = episodes.length;
    if (!total) return { prevEpisode: null as Episode | null, nextEpisode: null as Episode | null };

    const currentIndex = episodes.findIndex((ep) => ep.id === currentEpisodeId);
    if (currentIndex === -1) return { prevEpisode: null, nextEpisode: null };

    const findSibling = (direction: -1 | 1) => {
      for (let i = currentIndex + direction; i >= 0 && i < total; i += direction) {
        const candidate = episodes[i];
        if (candidate.status !== EpisodeStatus.LOCKED) return candidate;
      }
      return null;
    };

    return {
      prevEpisode: findSibling(-1),
      nextEpisode: findSibling(1),
    };
  }, [episodes, currentEpisodeId]);
}
