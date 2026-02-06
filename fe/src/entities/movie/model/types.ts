export interface Movie {
  id: string;
  title: string;
  originalTitle?: string;
  slug?: string;
  poster: string;
  backdrop: string;
  slider?: string;
  year: number;
  rating: number;
  duration: string;
  genres: string[];
  description: string;
  matchScore?: number;
  isNew?: boolean;
  type: "movie" | "series";
  resolution?: string;
}

export interface Episode {
  id: string;
  title: string;
  duration: string;
  thumbnail: string;
  watched?: boolean;
  progress?: number;
  number: number;
}

export interface CastMember {
  id: string;
  name: string;
  photo: string;
}

export enum TabType {
  EPISODES = "EPISODES",
  TRAILER = "TRAILER",
  COMMENTS = "COMMENTS",
}
