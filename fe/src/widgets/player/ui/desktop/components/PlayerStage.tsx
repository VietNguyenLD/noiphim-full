"use client";

import type { RefObject } from "react";
import type { Episode } from "@/widgets/player/model/types";
import { useAutoNext } from "../../../hooks/useAutoNext";
import { useMediaReady } from "../../../hooks/useMediaReady";

interface PlayerStageProps {
  containerRef: RefObject<HTMLDivElement | null>;
  videoRef: RefObject<HTMLVideoElement | null>;

  useEmbed: boolean;
  embedSrc: string;
  title: string;

  hasVideoSource: boolean;
  poster?: string;

  onMediaReady: () => void;

  nextEpisode: Episode | null;
  onEpisodeSelect: (ep: Episode) => void;
  isSwitching: boolean;
}

export function PlayerStage({
  containerRef,
  videoRef,
  useEmbed,
  embedSrc,
  title,
  hasVideoSource,
  onMediaReady,
  nextEpisode,
  onEpisodeSelect,
  isSwitching,
}: PlayerStageProps) {
  useMediaReady(videoRef, { enabled: !useEmbed && hasVideoSource, onMediaReady });
  useAutoNext(videoRef, {
    enabled: !useEmbed && hasVideoSource,
    nextEpisode,
    onEpisodeSelect,
    isSwitching,
  });

  return (
    <div
      className="video-container group relative flex flex-1 items-center justify-center"
      ref={containerRef}
    >
      {useEmbed ? (
        <iframe
          src={embedSrc}
          className="h-full w-full"
          allow="autoplay; fullscreen"
          allowFullScreen
          title={title}
          onLoad={onMediaReady}
        />
      ) : hasVideoSource ? (
        <video
          ref={videoRef}
          // key helps reset element state when switching episodes
          key={title}
          className="h-full w-full object-contain bg-black"
          controls
          playsInline
          autoPlay
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-black/60 text-sm text-white/70">
          Tập này chưa có nguồn phát.
        </div>
      )}
    </div>
  );
}
