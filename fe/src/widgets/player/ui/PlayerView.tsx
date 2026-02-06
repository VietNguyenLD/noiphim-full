"use client";

import { useParams, useSearchParams } from "next/navigation";
import { useMemo, useState, useEffect, useCallback, useRef } from "react";
import { pickStreams } from "@/widgets/player/hooks/pickStreams";
import type { Episode, ShowInfo } from "@/widgets/player/model/types";
import { EpisodeStatus } from "@/widgets/player/model/types";
import { DesktopLayout } from "@/widgets/player/ui/desktop/DesktopLayout";
import { MobilePlayer } from "@/widgets/player/ui/mobile/MobilePlayer";

type ApiSeason = {
  id?: string;
  movie_id?: string;
  season_number?: number;
  title?: string;
};

type ApiEpisode = {
  id?: string;
  movie_id?: string;
  season_id?: string;
  episode_number?: number;
  name?: string;
  air_date?: string | null;
  duration_min?: number | string | null;
  is_active?: boolean;
};

type ApiEpisodesPayload = {
  seasons?: ApiSeason[];
  episodes?: ApiEpisode[];
};

type ApiMovieDetail = {
  id?: string;
  slug?: string;
  title?: string;
  original_title?: string;
  type?: string;
  year?: number | string;
  quality?: string | null;
  language?: string | null;
  subtitle?: string | null;
  poster_url?: string | null;
  backdrop_url?: string | null;
  genres?: Array<{ id?: string; name?: string; slug?: string }>;
};

type ApiStreamItem = {
  id?: string;
  server_id?: string;
  label?: string;
  url?: string;
  headers?: Record<string, string> | null;
  drm?: unknown;
  priority?: number;
  is_active?: boolean;
};

type ApiStreamsPayload = {
  streams?: ApiStreamItem[];
};

const DEFAULT_API_BASE = "http://localhost:3000";

function getApiBaseUrl() {
  const envBase = process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_BASE;
  return envBase.endsWith("/") ? envBase.slice(0, -1) : envBase;
}

function toNumber(value: unknown, fallback: number) {
  const parsed = typeof value === "string" ? parseFloat(value) : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeQuery(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

type EpisodeWithIndex = Episode & { _q: string }; // cache normalized search string

function mapEpisodes(
  seasons: ApiSeason[],
  episodes: ApiEpisode[],
  thumbnail: string,
  durationFallback: string
) {
  const activeEpisodes = (episodes ?? []).filter((ep) => ep.is_active !== false);

  const sortedSeasons = [...(seasons ?? [])].sort(
    (a, b) => (a.season_number ?? 0) - (b.season_number ?? 0)
  );

  const finalSeasons =
    sortedSeasons.length === 0 && activeEpisodes.length > 0
      ? [{ id: "season-1", season_number: 1, title: "Season 1" }]
      : sortedSeasons;

  const seasonOrder = new Map(
    finalSeasons.map((season, index) => [season.id ?? `season-${index}`, index])
  );

  const mappedEpisodes: EpisodeWithIndex[] = activeEpisodes.map((ep, index) => {
    const durationValue = toNumber(ep.duration_min, 0);

    const seasonId = ep.season_id ?? finalSeasons[0]?.id ?? "season-1";
    const seasonIndex = seasonOrder.get(seasonId) ?? 0;
    const seasonNumber = (finalSeasons[seasonIndex]?.season_number ?? seasonIndex + 1) as number;

    const number = ep.episode_number ?? index + 1;
    const title = ep.name ?? `Tập ${number}`;

    return {
      id: ep.id ?? `episode-${index}`,
      title,
      duration: durationValue > 0 ? `${durationValue}m` : durationFallback,
      thumbnail,
      season: seasonNumber,
      number,
      status: EpisodeStatus.NEXT,
      progress: 0,
      _q: normalizeQuery(`${title} ${number} ${seasonNumber}`),
    };
  });

  mappedEpisodes.sort((a, b) => a.season - b.season || a.number - b.number);

  return { seasons: finalSeasons, episodes: mappedEpisodes };
}

function pickDefaultEpisode(episodes: Episode[]) {
  return episodes.length ? episodes[0] : null;
}

function pickEpisodeByParam(episodes: Episode[], epParam: string | null) {
  if (!epParam) return null;

  const byId = episodes.find((e) => e.id === epParam);
  if (byId) return byId;

  const numeric = Number(epParam);
  if (Number.isFinite(numeric)) {
    return episodes.find((e) => e.number === numeric) ?? null;
  }
  return null;
}

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => setIsDesktop(mq.matches);
    onChange();

    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  return isDesktop;
}

export function PlayerView() {
  const params = useParams();
  const searchParams = useSearchParams();

  const slug = typeof params?.slug === "string" ? params.slug : null;
  const epParam = searchParams?.get("ep") ?? null;

  const isDesktop = useIsDesktop();

  const [episodes, setEpisodes] = useState<EpisodeWithIndex[]>([]);
  const [currentEpisode, setCurrentEpisode] = useState<Episode | null>(null);
  const [showInfo, setShowInfo] = useState<ShowInfo>({
    title: "Đang tải...",
    genres: [],
    quality: "",
    audio: "",
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const [isSwitching, setIsSwitching] = useState(false);
  const [streamError, setStreamError] = useState(false);

  // Only accept the latest stream request result
  const streamReqIdRef = useRef(0);

  const loadEpisodeWithStreams = useCallback(async (episode: Episode) => {
    const reqId = ++streamReqIdRef.current;

    setIsSwitching(true);
    setStreamError(false);
    setCurrentEpisode(episode);

    try {
      const base = getApiBaseUrl();
      const res = await fetch(`${base}/episodes/${episode.id}/streams`, { cache: "no-store" });
      if (!res.ok) throw new Error("streams_fetch_failed");

      const json = (await res.json()) as ApiStreamsPayload;
      const { hlsUrl, embedUrl } = pickStreams(json.streams ?? []);
      if (!hlsUrl && !embedUrl) throw new Error("no_stream");

      // ignore late response
      if (reqId !== streamReqIdRef.current) return;

      const url = hlsUrl ?? embedUrl ?? "";
      const isHls = Boolean(hlsUrl);

      setCurrentEpisode({
        ...episode,
        videoUrl: url,
        m3u8Url: hlsUrl ?? undefined,
        embedUrl: embedUrl ?? undefined,
        streamLabel: isHls ? "HLS" : "Embed",
      });
      setStreamError(false);
    } catch {
      if (reqId !== streamReqIdRef.current) return;
      setStreamError(true);
    } finally {
      if (reqId === streamReqIdRef.current) setIsSwitching(false);
    }
  }, []);

  // initial load (detail + episodes)
  useEffect(() => {
    if (!slug) return;
    const controller = new AbortController();

    (async () => {
      setIsLoading(true);
      setHasError(false);
      setStreamError(false);

      try {
        const base = getApiBaseUrl();

        const [detailRes, episodesRes] = await Promise.all([
          fetch(`${base}/movies/${slug}`, { signal: controller.signal }),
          fetch(`${base}/movies/${slug}/episodes`, { signal: controller.signal }),
        ]);

        if (!detailRes.ok || !episodesRes.ok) throw new Error("player_fetch_failed");

        const detailJson = (await detailRes.json()) as ApiMovieDetail;
        const episodesJson = (await episodesRes.json()) as ApiEpisodesPayload;

        const genres =
          detailJson.genres?.map((g) => g.name).filter((x): x is string => Boolean(x)) ?? [];

        setShowInfo({
          title: detailJson.title ?? "Đang cập nhật",
          genres,
          quality: detailJson.quality ?? "",
          audio: detailJson.language ?? detailJson.subtitle ?? "",
        });

        const thumb = detailJson.backdrop_url ?? detailJson.poster_url ?? "";
        const mapped = mapEpisodes(
          episodesJson.seasons ?? [],
          episodesJson.episodes ?? [],
          thumb,
          ""
        );

        setEpisodes(mapped.episodes);

        const desired =
          pickEpisodeByParam(mapped.episodes, epParam) ?? pickDefaultEpisode(mapped.episodes);

        if (!desired) {
          setCurrentEpisode(null);
          setStreamError(true);
          return;
        }

        await loadEpisodeWithStreams(desired);
      } catch {
        if (!controller.signal.aborted) setHasError(true);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    })();

    return () => controller.abort();
  }, [slug, epParam, loadEpisodeWithStreams]);

  // when epParam changes after list loaded
  useEffect(() => {
    if (!epParam || episodes.length === 0) return;
    const target = pickEpisodeByParam(episodes, epParam);
    if (!target) return;
    if (currentEpisode?.id === target.id) return;
    void loadEpisodeWithStreams(target);
  }, [epParam, episodes, currentEpisode?.id, loadEpisodeWithStreams]);

  const filteredEpisodes = useMemo(() => {
    const q = normalizeQuery(searchQuery);
    if (!q) return episodes;

    // no dedupe pass needed if backend is clean; keep it cheap
    return episodes.filter((ep) => ep._q.includes(q));
  }, [episodes, searchQuery]);

  const handleEpisodeSelect = useCallback(
    (episode: Episode) => {
      void loadEpisodeWithStreams(episode);
    },
    [loadEpisodeWithStreams]
  );

  if (isLoading || !currentEpisode) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-player-black text-foreground">
        <div className="flex flex-col items-center gap-3 text-center">
          {hasError ? <p className="text-xs text-red-400">Không thể tải dữ liệu phim.</p> : null}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-player-black text-foreground">
      {streamError ? (
        <div className="mx-auto max-w-5xl px-6 pt-4 text-center text-sm text-amber-300">
          Tập này chưa có nguồn phát.
        </div>
      ) : null}

      {isDesktop ? (
        <div className="h-screen w-full">
          <DesktopLayout
            currentEpisode={currentEpisode}
            showInfo={showInfo}
            episodes={filteredEpisodes as Episode[]}
            onEpisodeSelect={handleEpisodeSelect}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            isSwitching={isSwitching}
            onMediaReady={() => setIsSwitching(false)}
          />
        </div>
      ) : (
        <MobilePlayer
          key={currentEpisode.id}
          episode={currentEpisode}
          showInfo={showInfo}
          episodes={episodes as Episode[]}
          onEpisodeSelect={handleEpisodeSelect}
        />
      )}
    </div>
  );
}
