"use client";

type StreamItem = {
  label?: string;
  url?: string;
  is_active?: boolean;
  priority?: number;
};

const isHlsStream = (stream: StreamItem) =>
  (stream.label ?? "").toLowerCase().includes("hls") || (stream.url ?? "").includes(".m3u8");

export function pickStreams(streams: StreamItem[]) {
  const active = streams
    .filter((stream) => stream.is_active !== false && Boolean(stream.url))
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));

  const hls = active.find(isHlsStream) ?? null;
  const embed = active.find((stream) => !isHlsStream(stream)) ?? null;

  return {
    hlsUrl: hls?.url ?? null,
    embedUrl: embed?.url ?? null,
  };
}
