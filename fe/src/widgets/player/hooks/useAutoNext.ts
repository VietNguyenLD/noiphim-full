"use client";

import { useEffect } from "react";
import type { Episode } from "@/widgets/player/model/types";

type Params = {
  enabled: boolean;
  nextEpisode: Episode | null;
  onEpisodeSelect: (ep: Episode) => void;
  isSwitching: boolean;
};

export function useAutoNext(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  { enabled, nextEpisode, onEpisodeSelect, isSwitching }: Params
) {
  useEffect(() => {
    if (!enabled) return;

    const video = videoRef.current;
    if (!video) return;

    const handleEnded = () => {
      if (isSwitching) return;
      if (nextEpisode) onEpisodeSelect(nextEpisode);
    };

    video.addEventListener("ended", handleEnded);
    return () => video.removeEventListener("ended", handleEnded);
  }, [videoRef, enabled, nextEpisode, onEpisodeSelect, isSwitching]);
}
