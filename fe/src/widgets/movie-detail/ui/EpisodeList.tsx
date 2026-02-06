"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Episode, GalleryImage, Season } from "@/widgets/movie-detail/model/types";

interface EpisodeListProps {
  episodes: Episode[];
  galleryImages?: GalleryImage[];
  playHref?: string;
  seasons?: Season[];
}

const baseTabs = [
  { id: "episodes", label: "Tập phim" },
  { id: "album", label: "Album" },
  { id: "comments", label: "Bình luận" },
  { id: "details", label: "Thông tin chi tiết" },
] as const;

export function EpisodeList({
  episodes,
  galleryImages = [],
  playHref,
  seasons = [],
}: EpisodeListProps) {
  const tabs = useMemo(() => baseTabs, []);
  const initialTab: (typeof tabs)[number]["id"] = "episodes";
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]["id"]>(initialTab);
  const sortedSeasons = useMemo(
    () => [...seasons].sort((a, b) => (a.seasonNumber ?? 0) - (b.seasonNumber ?? 0)),
    [seasons]
  );
  const [activeSeasonId, setActiveSeasonId] = useState<string | null>(sortedSeasons[0]?.id ?? null);
  const effectiveSeasonId = useMemo(() => {
    if (sortedSeasons.length === 0) return null;
    if (activeSeasonId && sortedSeasons.some((season) => season.id === activeSeasonId)) {
      return activeSeasonId;
    }
    return sortedSeasons[0].id;
  }, [activeSeasonId, sortedSeasons]);

  const filteredEpisodes = useMemo(() => {
    const list = effectiveSeasonId
      ? episodes.filter((episode) => episode.seasonId === effectiveSeasonId)
      : episodes;
    return [...list].sort((a, b) => (a.episodeNumber ?? 0) - (b.episodeNumber ?? 0));
  }, [episodes, effectiveSeasonId]);

  return (
    <section className="mx-auto max-w-7xl px-6 py-12 lg:px-12">
      <div className="hide-scrollbar mb-8 flex gap-6 overflow-x-auto border-b border-white/10 md:gap-10">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`pb-4 text-sm font-semibold whitespace-nowrap transition-all duration-300 md:text-lg ${
              activeTab === tab.id
                ? "border-b-2 border-primary font-bold text-white"
                : "text-muted hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "episodes" ? (
        filteredEpisodes.length > 0 ? (
          <div className="space-y-4">
            {sortedSeasons.length > 1 ? (
              <div className="flex flex-wrap items-center gap-2">
                {sortedSeasons.map((season) => (
                  <button
                    key={season.id}
                    type="button"
                    onClick={() => setActiveSeasonId(season.id)}
                    className={`rounded-full border px-4 py-1 text-xs font-semibold transition-all ${
                      effectiveSeasonId === season.id
                        ? "border-primary bg-primary/20 text-white"
                        : "border-white/10 text-muted hover:border-primary/40 hover:text-white"
                    }`}
                  >
                    {season.title}
                  </button>
                ))}
              </div>
            ) : null}

            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12">
              {filteredEpisodes.map((episode, index) => {
                const label = `Tập ${episode.episodeNumber ?? index + 1}`;
                const button = (
                  <button
                    type="button"
                    className="flex h-9 min-w-[75px] w-full items-center justify-center rounded-lg bg-primary/90 px-2 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg shadow-primary/20 transition-all hover:scale-105 hover:bg-primary active:scale-95"
                  >
                    {label}
                  </button>
                );

                const href =
                  playHref && episode.id
                    ? `${playHref}?ep=${encodeURIComponent(episode.id)}`
                    : playHref ?? "#";
                return (
                  <div
                    key={episode.id}
                    className={`${episode.isLocked ? "opacity-50" : "opacity-100"}`}
                  >
                    {playHref ? (
                      <Link
                        href={href}
                        className={`block ${episode.isLocked ? "pointer-events-none" : ""}`}
                        aria-disabled={episode.isLocked}
                      >
                        {button}
                      </Link>
                    ) : (
                      button
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-surface-dark p-6 text-sm text-muted">
            Hiện chưa có tập phim cho nội dung này.
          </div>
        )
      ) : null}

      {activeTab === "album" ? (
        <div className="rounded-2xl bg-surface-dark">
          {galleryImages.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {galleryImages.map((image) => (
                <div key={image.id} className="overflow-hidden rounded-xl border border-white/5">
                  <img
                    src={image.url}
                    alt="Gallery"
                    className="aspect-video w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted">Chưa có ảnh trong album.</p>
          )}
        </div>
      ) : null}

      {activeTab === "comments" ? (
        <div className="rounded-2xl border border-white/10 bg-surface-dark p-6 text-sm text-muted">
          Khu vực bình luận đang được cập nhật.
        </div>
      ) : null}

      {activeTab === "details" ? (
        <div className="rounded-2xl border border-white/10 bg-surface-dark p-6 text-sm text-muted">
          Thông tin chi tiết sẽ được cập nhật sau.
        </div>
      ) : null}
    </section>
  );
}
