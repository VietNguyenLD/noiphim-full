import { NextResponse } from "next/server";
import { buildRophimImageUrl } from "@/shared/config/env.server";
import {
  buildUpstreamHeaders,
  logUpstreamError,
  readUpstreamErrorBody,
} from "@/shared/lib/upstream";

export const runtime = "nodejs";
export async function GET(_request: Request, context: { params: Promise<{ id?: string }> }) {
  const params = await context.params;
  const id = params?.id;
  if (!id) {
    return NextResponse.json({ status: false, msg: "Missing id" }, { status: 400 });
  }

  try {
    const url = `https://rophimapi.net/v1/movie/suggestion/${id}`;
    const response = await fetch(url, {
      cache: "no-store",
      headers: buildUpstreamHeaders("https://rophimapi.net"),
    });

    if (!response.ok) {
      const body = await readUpstreamErrorBody(response);
      logUpstreamError("Rophim suggestion upstream error", {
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
      result?: Array<{
        _id?: string;
        public_id?: string;
        title?: string;
        year?: string | number;
        imdb_rating?: string | number | { $numberDecimal?: string };
        genres?: Array<{ name?: string }>;
        images?: { posters?: Array<{ path?: string }> };
      }>;
    };

    const items = (json.result ?? []).map((movie, index) => {
      const posterPath = movie.images?.posters?.[0]?.path;
      const posterUrl = buildRophimImageUrl(posterPath, "poster") ?? "";
      const genres = (movie.genres ?? [])
        .map((genre) => genre.name)
        .filter((name): name is string => Boolean(name));
      const year = typeof movie.year === "string" ? parseInt(movie.year, 10) : (movie.year ?? 0);
      const ratingValue =
        typeof movie.imdb_rating === "object" && movie.imdb_rating !== null
          ? parseFloat((movie.imdb_rating as { $numberDecimal?: string }).$numberDecimal ?? "0")
          : Number(movie.imdb_rating ?? 0);

      return {
        id: movie._id ?? movie.public_id ?? `suggestion-${index}`,
        title: movie.title ?? "Untitled",
        year,
        genre: genres[0] ?? "Đang cập nhật",
        rating: Number.isFinite(ratingValue) ? ratingValue : 0,
        poster: posterUrl,
      };
    });

    return NextResponse.json({ status: true, result: items });
  } catch (error) {
    logUpstreamError("Rophim suggestion fetch failed", {
      id,
      error: error instanceof Error ? error.message : "Unknown error",
    });
    return NextResponse.json({ status: false, msg: "Upstream error" }, { status: 502 });
  }
}
