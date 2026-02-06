type StreamItem = {
  label: "HLS" | "Embed" | string;
  url: string;
  is_active?: boolean;
  priority?: number;
};

export function pickStreams(streams: StreamItem[]) {
  const active = (streams ?? []).filter((s) => s?.is_active !== false && !!s?.url);

  const hls = active
    .filter((s) => (s.label || "").toLowerCase() === "hls" || s.url.includes(".m3u8"))
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0))[0];

  const embed = active
    .filter((s) => (s.label || "").toLowerCase() === "embed" || s.url.includes("/share/"))
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0))[0];

  return { hlsUrl: hls?.url ?? "", embedUrl: embed?.url ?? "" };
}
