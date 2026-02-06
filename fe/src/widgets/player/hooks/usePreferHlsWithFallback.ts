"use client";

import type { RefObject } from "react";
import { useEffect, useMemo, useRef, useState } from "react";

type Params = {
  videoRef: RefObject<HTMLVideoElement | null>;
  hlsUrl: string | null;
  embedUrl: string | null;
  poster?: string;
  onFallback?: () => void;
  timeoutMs?: number;
};

export function usePreferHlsWithFallback({
  videoRef,
  hlsUrl,
  embedUrl,
  poster,
  onFallback,
  timeoutMs = 10000,
}: Params) {
  const [useEmbed, setUseEmbed] = useState(() => !hlsUrl && Boolean(embedUrl));
  const [fallbackFailed, setFallbackFailed] = useState(false);
  const timeoutRef = useRef<number | null>(null);
  const resolvedHlsUrl = useMemo(() => hlsUrl ?? "", [hlsUrl]);
  const resolvedEmbedUrl = useMemo(() => embedUrl ?? "", [embedUrl]);

  useEffect(() => {
    setUseEmbed(!hlsUrl && Boolean(embedUrl));
    setFallbackFailed(false);
  }, [hlsUrl, embedUrl]);

  useEffect(() => {
    if (useEmbed) {
      const video = videoRef.current;
      if (!video) return;
      try {
        video.pause();
      } catch {}
      try {
        video.removeAttribute("src");
        video.load();
      } catch {}
      return;
    }

    if (!resolvedHlsUrl) return;

    const video = videoRef.current;
    if (!video) return;

    let hlsInstance: import("hls.js").default | null = null;
    let cancelled = false;

    const clearTimeoutSafe = () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };

    const triggerFallback = () => {
      if (cancelled) return;
      clearTimeoutSafe();
      if (resolvedEmbedUrl) {
        setUseEmbed(true);
        onFallback?.();
      } else {
        setFallbackFailed(true);
      }
    };

    const handleReady = () => clearTimeoutSafe();
    const handleError = () => triggerFallback();
    const handleStalled = () => triggerFallback();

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

    video.addEventListener("error", handleError);
    video.addEventListener("stalled", handleStalled);
    video.addEventListener("canplay", handleReady);
    video.addEventListener("playing", handleReady);

    timeoutRef.current = window.setTimeout(() => {
      triggerFallback();
    }, timeoutMs);

    const canNativeHls =
      video.canPlayType("application/vnd.apple.mpegurl") !== "" ||
      video.canPlayType("application/x-mpegURL") !== "";

    if (canNativeHls) {
      video.src = resolvedHlsUrl;
      void video.play().catch(() => {});
    } else {
      const loadHls = async () => {
        const { default: Hls } = await import("hls.js");
        if (cancelled) return;
        if (!Hls.isSupported()) {
          triggerFallback();
          return;
        }
        hlsInstance = new Hls({ enableWorker: true, lowLatencyMode: true });
        hlsInstance.loadSource(resolvedHlsUrl);
        hlsInstance.attachMedia(video);
        hlsInstance.on(Hls.Events.ERROR, (_event, data) => {
          if (data?.fatal) triggerFallback();
        });
      };

      void loadHls();
    }

    return () => {
      cancelled = true;
      clearTimeoutSafe();
      video.removeEventListener("error", handleError);
      video.removeEventListener("stalled", handleStalled);
      video.removeEventListener("canplay", handleReady);
      video.removeEventListener("playing", handleReady);
      if (hlsInstance) {
        try {
          hlsInstance.destroy();
        } catch {}
        hlsInstance = null;
      }
      try {
        video.removeAttribute("src");
        video.load();
      } catch {}
    };
  }, [videoRef, useEmbed, resolvedHlsUrl, resolvedEmbedUrl, poster, onFallback, timeoutMs]);

  return { useEmbed, fallbackFailed };
}
