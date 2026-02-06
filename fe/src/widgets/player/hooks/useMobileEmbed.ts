"use client";

import { useMemo } from "react";
import type { Episode } from "@/widgets/player/model/types";

export function useMobileEmbed(episode: Episode, forceEmbed: boolean) {
  const isEmbed =
    Boolean(episode.embedUrl) ||
    (typeof episode.videoUrl === "string" &&
      (episode.videoUrl.includes("embed.") || episode.videoUrl.includes("embed.php")));

  const videoSrc = episode.m3u8Url || episode.videoUrl || "";
  const hasVideoSource = Boolean(videoSrc);
  const isHls = typeof videoSrc === "string" && videoSrc.includes(".m3u8");

  // Keep old rule: use embed when forced OR (no m3u8Url && embed)
  const useEmbed = forceEmbed || (!episode.m3u8Url && isEmbed);

  const embedSrc = useMemo(() => {
    const target = episode.embedUrl ?? episode.videoUrl;
    if (!isEmbed || !target) return target ?? "";
    try {
      const url = new URL(target);
      url.searchParams.set("controls", "1");
      url.searchParams.set("autoplay", "0");
      url.searchParams.set("muted", "0");
      url.searchParams.set("playsinline", "1");
      return url.toString();
    } catch {
      const joiner = target.includes("?") ? "&" : "?";
      return `${target}${joiner}controls=1&autoplay=0&muted=0&playsinline=1`;
    }
  }, [episode.embedUrl, episode.videoUrl, isEmbed]);

  return { isEmbed, useEmbed, embedSrc, videoSrc, hasVideoSource, isHls };
}
