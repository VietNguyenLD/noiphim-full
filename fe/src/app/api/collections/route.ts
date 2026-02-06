import { NextResponse, type NextRequest } from "next/server";
import { ROPHIM_COLLECTIONS } from "@/shared/config/constants";
import { buildRophimUrl } from "@/shared/config/env.server";
import {
  buildUpstreamHeaders,
  logUpstreamError,
  readUpstreamErrorBody,
} from "@/shared/lib/upstream";

const COLLECTIONS_PATH = "/collection/list";

export const runtime = "nodejs";
function readPositiveInt(value: string | null, fallback: number, max?: number) {
  const parsed = value ? parseInt(value, 10) : fallback;
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }

  if (max && parsed > max) {
    return max;
  }

  return parsed;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = readPositiveInt(searchParams.get("page"), ROPHIM_COLLECTIONS.DEFAULT_PAGE);
  const limit = readPositiveInt(
    searchParams.get("limit"),
    ROPHIM_COLLECTIONS.DEFAULT_LIMIT,
    ROPHIM_COLLECTIONS.MAX_LIMIT
  );

  const url = buildRophimUrl(COLLECTIONS_PATH, { page, limit });

  try {
    const response = await fetch(url, {
      cache: "no-store",
      headers: buildUpstreamHeaders("https://rophimapi.net"),
    });

    if (!response.ok) {
      const body = await readUpstreamErrorBody(response);
      logUpstreamError("Rophim collections upstream error", {
        url,
        status: response.status,
        statusText: response.statusText,
        body,
      });
      return NextResponse.json(
        {
          ok: false,
          status: response.status,
          statusText: response.statusText,
          url,
        },
        { status: 502 }
      );
    }

    const data = await response.json();
    return NextResponse.json({ ok: true, data, page, limit });
  } catch (error) {
    logUpstreamError("Rophim collections fetch failed", {
      url,
      error: error instanceof Error ? error.message : "Unknown error",
    });
    return NextResponse.json(
      {
        ok: false,
        message: "Failed to fetch collection list on the server.",
        error: error instanceof Error ? error.message : "Unknown error",
        url,
      },
      { status: 500 }
    );
  }
}
