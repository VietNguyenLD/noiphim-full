"use client";

import type { RefObject } from "react";
import { useEffect } from "react";
import { useAutoNext } from "@/widgets/player/hooks/useAutoNext";
import { useMediaReady } from "@/widgets/player/hooks/useMediaReady";
import { usePreferHlsWithFallback } from "@/widgets/player/hooks/usePreferHlsWithFallback";
import type { Episode } from "@/widgets/player/model/types";

interface MobileStageProps {
  episodeTitle: string;
  poster?: string;

  embedSrc: string;
  hlsUrl: string | null;
  embedUrl: string | null;

  videoRef: RefObject<HTMLVideoElement | null>;

  forceEmbed: boolean;
  onForceEmbed: () => void;

  nextEpisode: Episode | null;
  onEpisodeSelect: (ep: Episode) => void;
  isSwitching: boolean;

  onMediaReady?: () => void;
}

export function MobileStage({
  episodeTitle,
  poster,
  embedSrc,
  hlsUrl,
  embedUrl,
  videoRef,
  forceEmbed,
  onForceEmbed,
  nextEpisode,
  onEpisodeSelect,
  isSwitching,
  onMediaReady,
}: MobileStageProps) {
  const { useEmbed, fallbackFailed } = usePreferHlsWithFallback({
    videoRef,
    hlsUrl: forceEmbed ? null : hlsUrl,
    embedUrl,
    poster,
    onFallback: onForceEmbed,
  });

  const hasPlayableSource = useEmbed ? Boolean(embedUrl) : Boolean(hlsUrl);

  // media ready (optional)
  useMediaReady(videoRef, {
    enabled: !useEmbed && hasPlayableSource && Boolean(onMediaReady) && !fallbackFailed,
    onMediaReady: () => onMediaReady?.(),
  });

  // auto-next on ended
  useAutoNext(videoRef, {
    enabled: !useEmbed && hasPlayableSource && !fallbackFailed,
    nextEpisode,
    onEpisodeSelect,
    isSwitching,
  });

  // Extra safety: if video element errors, force embed (when available)

  useEffect(() => {
    if (useEmbed) return;
    if (!embedUrl) return;

    const video = videoRef.current;
    if (!video) return;

    const handleError = () => onForceEmbed();
    video.addEventListener("error", handleError);

    return () => {
      video.removeEventListener("error", handleError);
    };
  }, [useEmbed, embedUrl, onForceEmbed, videoRef]);

  return (
    <div className="absolute inset-0 z-0 opacity-80">
      {useEmbed ? (
        <iframe
          src={embedSrc}
          className="h-full w-full"
          allow="autoplay; fullscreen"
          allowFullScreen
          title={episodeTitle}
        />
      ) : hasPlayableSource && !fallbackFailed ? (
        <video
          ref={videoRef}
          className="h-full w-full "
          // default controls
          controls
          playsInline
          // mobile: autoplay thường bị chặn nếu không muted
          autoPlay
          poster={poster}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-black/60 text-sm text-white/70">
          Tập này chưa có nguồn phát.
        </div>
      )}
    </div>
  );
}
