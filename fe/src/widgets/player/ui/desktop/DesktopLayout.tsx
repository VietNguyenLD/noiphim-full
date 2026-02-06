"use client";

import { useMemo, useRef } from "react";
import { cleanTitle } from "@/shared/utils";
import type { Episode, ShowInfo } from "@/widgets/player/model/types";

import { useEpisodeNavigation } from "../../hooks/useEpisodeNavigation";
import { usePreferHlsWithFallback } from "../../hooks/usePreferHlsWithFallback";
import { EpisodeSidebar } from "./components/EpisodeSidebar";
import { PlayerMetaBar } from "./components/PlayerMetaBar";
import { PlayerStage } from "./components/PlayerStage";

interface DesktopLayoutProps {
  currentEpisode: Episode;
  showInfo: ShowInfo;
  episodes: Episode[];
  onEpisodeSelect: (ep: Episode) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  isSwitching: boolean;
  onMediaReady: () => void;
}

export function DesktopLayout({
  currentEpisode,
  showInfo,
  episodes,
  onEpisodeSelect,
  searchQuery,
  setSearchQuery,
  isSwitching,
  onMediaReady,
}: DesktopLayoutProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const hlsUrl = currentEpisode.m3u8Url ?? null;
  const embedUrl = currentEpisode.embedUrl ?? null;

  const embedSrc = useMemo(() => {
    const embedTarget = embedUrl;
    if (!embedTarget) return "";

    try {
      const url = new URL(embedTarget);
      url.searchParams.set("controls", "1");
      url.searchParams.set("autoplay", "0");
      url.searchParams.set("muted", "0");
      url.searchParams.set("playsinline", "1");
      return url.toString();
    } catch {
      const joiner = embedTarget.includes("?") ? "&" : "?";
      return `${embedTarget}${joiner}controls=1&autoplay=0&muted=0&playsinline=1`;
    }
  }, [embedUrl]);

  const { useEmbed, fallbackFailed } = usePreferHlsWithFallback({
    videoRef,
    hlsUrl,
    embedUrl,
    poster: currentEpisode.thumbnail,
  });

  const hasPlayableSource = useEmbed ? Boolean(embedUrl) : Boolean(hlsUrl);

  const { prevEpisode, nextEpisode } = useEpisodeNavigation(episodes, currentEpisode.id);

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-1 overflow-hidden">
        <div className="relative flex flex-1 flex-col overflow-hidden bg-player-black">
          <PlayerStage
            containerRef={containerRef}
            videoRef={videoRef}
            useEmbed={useEmbed}
            embedSrc={embedSrc}
            title={currentEpisode.title}
            poster={currentEpisode.thumbnail}
            hasVideoSource={hasPlayableSource && !fallbackFailed}
            onMediaReady={onMediaReady}
            // auto-next
            nextEpisode={nextEpisode}
            onEpisodeSelect={onEpisodeSelect}
            isSwitching={isSwitching}
          />

          <PlayerMetaBar
            title={cleanTitle(currentEpisode.title)}
            season={currentEpisode.season}
            number={currentEpisode.number}
            genres={showInfo.genres}
            quality={showInfo.quality}
            audio={showInfo.audio}
            prevEpisode={prevEpisode}
            nextEpisode={nextEpisode}
            isSwitching={isSwitching}
            onEpisodeSelect={onEpisodeSelect}
          />
        </div>

        <EpisodeSidebar
          episodes={episodes}
          currentEpisodeId={currentEpisode.id}
          onEpisodeSelect={onEpisodeSelect}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />
      </div>
    </div>
  );
}
