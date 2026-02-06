"use client";

import { useEffect } from "react";

type Params = { enabled: boolean; onMediaReady: () => void };

export function useMediaReady(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  { enabled, onMediaReady }: Params
) {
  useEffect(() => {
    if (!enabled) return;

    const video = videoRef.current;
    if (!video) return;

    const handleReady = () => onMediaReady();
    video.addEventListener("loadedmetadata", handleReady);
    video.addEventListener("canplay", handleReady);

    return () => {
      video.removeEventListener("loadedmetadata", handleReady);
      video.removeEventListener("canplay", handleReady);
    };
  }, [videoRef, enabled, onMediaReady]);
}
