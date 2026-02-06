import { NextResponse } from "next/server";
import { buildRophimUrl } from "@/shared/config/env.server";
import {
  buildUpstreamHeaders,
  logUpstreamError,
  readUpstreamErrorBody,
} from "@/shared/lib/upstream";

export const runtime = "nodejs";
type RophimEpisode = {
  _id?: string;
  episode_number?: number;
  name?: string;
  image_path?: string;
  air_date?: string;
  air_time?: string;
  season_number?: number;
};

type RophimSeason = {
  _id?: string;
  name?: string;
  season_number?: number;
  episodes?: RophimEpisode[];
};

export async function GET(_request: Request, context: { params: Promise<{ id?: string }> }) {
  const params = await context.params;
  const id = params?.id;
  if (!id) {
    return NextResponse.json({ status: false, msg: "Missing id" }, { status: 400 });
  }

  const parseAirDateTime = (airDate?: string, airTime?: string) => {
    if (!airDate) return null;
    const timeMatch = airTime?.match(/^\d{1,2}:\d{2}/)?.[0] ?? "00:00";
    const [hours, minutes] = timeMatch.split(":").map((value) => Number(value));
    if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return null;

    const isoMatch = airDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (isoMatch) {
      const [, year, month, day] = isoMatch;
      const parsed = new Date(Number(year), Number(month) - 1, Number(day), hours, minutes, 0);
      return Number.isNaN(parsed.getTime()) ? null : parsed;
    }

    const dmyMatch = airDate.match(/^(\d{2})-(\d{2})-(\d{4})$/);
    if (dmyMatch) {
      const [, day, month, year] = dmyMatch;
      const parsed = new Date(Number(year), Number(month) - 1, Number(day), hours, minutes, 0);
      return Number.isNaN(parsed.getTime()) ? null : parsed;
    }

    const fallback = new Date(airDate);
    return Number.isNaN(fallback.getTime()) ? null : fallback;
  };

  try {
    const url = buildRophimUrl("movie/seasons", { mId: id });
    const response = await fetch(url, {
      cache: "no-store",
      headers: buildUpstreamHeaders("https://rophimapi.net"),
    });

    if (!response.ok) {
      const body = await readUpstreamErrorBody(response);
      logUpstreamError("Rophim seasons upstream error", {
        url,
        status: response.status,
        statusText: response.statusText,
        body,
      });
      return NextResponse.json(
        { status: false, msg: "Upstream error", upstreamStatus: response.status },
        { status: 502 }
      );
    }

    const json = (await response.json()) as {
      status?: boolean;
      result?: RophimSeason[];
    };

    const seasons = json.result ?? [];
    const episodes = seasons
      .slice()
      .sort((a, b) => (a.season_number ?? 0) - (b.season_number ?? 0))
      .flatMap((season) => {
        const seasonNumber = season.season_number ?? 0;
        const entries = season.episodes ?? [];
        return entries
          .slice()
          .sort((a, b) => (a.episode_number ?? 0) - (b.episode_number ?? 0))
          .map((episode, index) => {
            const number = episode.episode_number ?? index + 1;
            const title = episode.name?.trim() || `Tập ${number}`;
            const airDateTime = parseAirDateTime(episode.air_date, episode.air_time);
            const isLocked = airDateTime ? airDateTime.getTime() > Date.now() : false;
            return {
              id: episode._id ?? `${season._id ?? id}-${seasonNumber}-${number}`,
              title,
              thumbnail: episode.image_path ?? "",
              duration: episode.air_time ?? undefined,
              airDate: episode.air_date ?? undefined,
              airTime: episode.air_time ?? undefined,
              isNew: false,
              isLocked,
              quality: undefined,
              progress: 0,
            };
          });
      })
      .filter((episode) => Boolean(episode.thumbnail) || Boolean(episode.title));

    return NextResponse.json({ status: true, result: episodes });
  } catch (error) {
    logUpstreamError("Rophim seasons fetch failed", {
      id,
      error: error instanceof Error ? error.message : "Unknown error",
    });
    return NextResponse.json({ status: false, msg: "Upstream error" }, { status: 502 });
  }
}
