import { NextResponse } from "next/server";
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
    const url = `https://rophimapi.net/v1/movie/gallery/${id}`;
    const response = await fetch(url, {
      cache: "no-store",
      headers: buildUpstreamHeaders("https://rophimapi.net"),
    });

    if (!response.ok) {
      const body = await readUpstreamErrorBody(response);
      logUpstreamError("Rophim gallery upstream error", {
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
      result?: { images?: Array<{ _id?: string; path?: string; type?: number }> };
    };

    const images = (json.result?.images ?? [])
      .map((item, index) => ({
        id: item._id ?? `${id}-${index}`,
        url: item.path ?? "",
        type: item.type ?? 0,
      }))
      .filter((item) => Boolean(item.url));

    return NextResponse.json({ status: true, result: images });
  } catch (error) {
    logUpstreamError("Rophim gallery fetch failed", {
      id,
      error: error instanceof Error ? error.message : "Unknown error",
    });
    return NextResponse.json({ status: false, msg: "Upstream error" }, { status: 502 });
  }
}
