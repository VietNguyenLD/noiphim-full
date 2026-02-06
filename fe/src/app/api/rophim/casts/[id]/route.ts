import { NextResponse } from "next/server";
import {
  buildUpstreamHeaders,
  logUpstreamError,
  readUpstreamErrorBody,
} from "@/shared/lib/upstream";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id?: string }> }
) {
  const params = await context.params;
  const id = params?.id;

  if (!id) {
    return NextResponse.json({ status: false, msg: "Missing id" }, { status: 400 });
  }

  try {
    const url = `https://rophimapi.net/v1/movie/casts/${id}`;
    const response = await fetch(url, {
      cache: "no-store",
      headers: buildUpstreamHeaders("https://rophimapi.net"),
    });

    if (!response.ok) {
      const body = await readUpstreamErrorBody(response);
      logUpstreamError("Rophim casts upstream error", {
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

    const json = await response.json();

    const actors = (json.result ?? []).map((item: any, index: number) => ({
      id: `${id}-${index}`,
      name: item.cast?.name ?? `Diễn viên ${index + 1}`,
      role: item.character ?? "Diễn viên",
      imageUrl: item.cast?.profile_path
        ? `https://image.tmdb.org/t/p/w500${item.cast.profile_path}`
        : undefined,
    }));

    return NextResponse.json({ status: true, result: actors });
  } catch (err) {
    logUpstreamError("Rophim casts fetch failed", {
      id,
      error: err instanceof Error ? err.message : "Unknown error",
    });
    return NextResponse.json({ status: false, msg: "Upstream error" }, { status: 502 });
  }
}
