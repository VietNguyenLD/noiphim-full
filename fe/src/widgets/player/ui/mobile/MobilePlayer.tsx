"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import type { Episode, ShowInfo } from "@/widgets/player/model/types";

import { useEpisodeNavigation } from "../../hooks/useEpisodeNavigation";
import { MobileDrawer } from "./components/MobileDrawer";
import { MobileStage } from "./components/MobileStage";
import { MobileTopBar } from "./components/MobileTopBar";

interface MobilePlayerProps {
  episode: Episode;
  showInfo: ShowInfo;
  episodes: Episode[];
  onEpisodeSelect: (ep: Episode) => void;
  onMediaReady?: () => void; // optional (mobile trước chưa có)
}

export function MobilePlayer({
  episode,
  showInfo,
  episodes,
  onEpisodeSelect,
  onMediaReady,
}: MobilePlayerProps) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [forceEmbed, setForceEmbed] = useState(false);
  const hlsUrl = episode.m3u8Url ?? null;
  const embedUrl = episode.embedUrl ?? null;

  const embedSrc = useMemo(() => {
    if (!embedUrl) return "";
    try {
      const url = new URL(embedUrl);
      url.searchParams.set("controls", "1");
      url.searchParams.set("autoplay", "0");
      url.searchParams.set("muted", "0");
      url.searchParams.set("playsinline", "1");
      return url.toString();
    } catch {
      const joiner = embedUrl.includes("?") ? "&" : "?";
      return `${embedUrl}${joiner}controls=1&autoplay=0&muted=0&playsinline=1`;
    }
  }, [embedUrl]);

  const { nextEpisode } = useEpisodeNavigation(episodes, episode.id);

  return (
    <div className="group/player flex h-screen w-full flex-col bg-black">
      <div className="relative flex flex-1 flex-col">
        <MobileStage
          episodeTitle={episode.title}
          poster={episode.thumbnail}
          embedSrc={embedSrc}
          videoRef={videoRef}
          hlsUrl={hlsUrl}
          embedUrl={embedUrl}
          forceEmbed={forceEmbed}
          onForceEmbed={() => setForceEmbed(true)}
          // auto-next
          nextEpisode={nextEpisode}
          onEpisodeSelect={onEpisodeSelect}
          isSwitching={false} // nếu bạn có state switching ở mobile thì truyền vào
          onMediaReady={onMediaReady}
        />

        <MobileTopBar
          showTitle={showInfo.title}
          episodeTitle={episode.title}
          onBack={() => router.back()}
        />
      </div>

      <div className="z-10 border-t border-white/10 bg-background-dark/95 px-6 pb-6 pt-4 backdrop-blur-xl">
        <div className="flex flex-col items-center gap-3">
          <div
            onClick={() => setIsDrawerOpen(true)}
            className="group/drawer flex w-full max-w-xs cursor-pointer flex-col items-center gap-1"
          >
            <div className="h-1 w-12 rounded-full bg-white/30 transition-colors group-hover/drawer:bg-primary"></div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-white/40 transition-colors group-hover/drawer:text-white">
              Vuốt lên để xem danh sách tập
            </p>
          </div>
        </div>
      </div>

      <MobileDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        episodes={episodes}
        activeEpisodeId={episode.id}
        onSelectEpisode={(item: Episode) => {
          onEpisodeSelect(item);
          setIsDrawerOpen(false);
        }}
      />
    </div>
  );
}
