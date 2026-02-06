import "server-only";

import { buildRophimUrl } from "@/shared/config/env.server";
import { buildUpstreamHeaders, logUpstreamError } from "@/shared/lib/upstream";

type ApiTopic = {
  _id?: string;
  name?: string;
  slug?: string;
  color?: string;
  order?: number;
};

type ApiPayload = {
  status?: boolean;
  result?: {
    items?: ApiTopic[];
  };
};

export type Topic = {
  id: string;
  name: string;
  slug: string;
  color?: string;
  order: number;
};

const TOPICS_PATH = "/collection/homepageTopics";

function mapTopic(topic: ApiTopic, index: number): Topic | null {
  const id = topic._id ?? topic.slug ?? `topic-${index}`;
  const name = topic.name?.trim();
  const slug = topic.slug ?? id;
  const order = typeof topic.order === "number" ? topic.order : index + 1;

  if (!name) return null;

  return {
    id,
    name,
    slug,
    color: topic.color?.trim(),
    order,
  };
}

export async function fetchHomepageTopics(): Promise<Topic[]> {
  const url = buildRophimUrl(TOPICS_PATH, {});

  try {
    const response = await fetch(url, {
      cache: "no-store",
      headers: buildUpstreamHeaders("https://rophimapi.net"),
    });

    if (!response.ok) {
      logUpstreamError("Rophim topics upstream error", {
        url,
        status: response.status,
        statusText: response.statusText,
      });
      return [];
    }

    const json = (await response.json()) as ApiPayload;
    const items = json.result?.items ?? [];

    return items
      .map(mapTopic)
      .filter((topic): topic is Topic => Boolean(topic))
      .sort((a, b) => a.order - b.order);
  } catch (error) {
    logUpstreamError("Rophim topics fetch failed", {
      error: error instanceof Error ? error.message : "Unknown error",
    });
    return [];
  }
}
