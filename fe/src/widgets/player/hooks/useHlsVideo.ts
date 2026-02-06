"use client";

import Hls from "hls.js";
import { useEffect } from "react";

type Params = {
  src: string;
  enabled: boolean;
  isHls: boolean;
  poster?: string;
};

export function useHlsVideo(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  { src, enabled, isHls, poster }: Params
) {
  useEffect(() => {
    if (!enabled) return;

    const video = videoRef.current;
    if (!video) return;

    let hls: Hls | null = null;

    // reset previous media state
    try {
      video.pause();
    } catch {}
    try {
      video.removeAttribute("src");
      video.load();
    } catch {}

    if (poster) {
      try {
        video.poster = poster;
      } catch {}
    }

    if (!src) return;

    // non-HLS
    if (!isHls) {
      video.src = src;
      void video.play().catch(() => {});
      return;
    }

    // HLS native (Safari)
    const canNativeHls =
      video.canPlayType("application/vnd.apple.mpegurl") !== "" ||
      video.canPlayType("application/x-mpegURL") !== "";

    if (canNativeHls) {
      video.src = src;
      void video.play().catch(() => {});
      return;
    }

    // HLS.js
    if (Hls.isSupported()) {
      hls = new Hls({ enableWorker: true, lowLatencyMode: true });
      hls.loadSource(src);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        void video.play().catch(() => {});
      });
    }

    return () => {
      if (hls) {
        try {
          hls.destroy();
        } catch {}
        hls = null;
      }
    };
  }, [videoRef, src, enabled, isHls, poster]);
}
