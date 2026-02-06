export enum EpisodeStatus {
  WATCHED = "Đã xem",
  NEXT = "Tập tiếp",
  LOCKED = "Khóa",
}

export type Episode = {
  id: string;
  title: string;
  duration: string;
  thumbnail: string;
  videoUrl?: string;
  embedUrl?: string;
  m3u8Url?: string;
  serverName?: string;
  streamLabel?: string;
  season: number;
  number: number;
  status: EpisodeStatus;
  progress?: number;
};

export type ShowInfo = {
  title: string;
  genres: string[];
  quality: string;
  audio: string;
};
