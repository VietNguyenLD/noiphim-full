export type MovieDetail = {
  id: string;
  title: string;
  originalTitle: string;
  slug?: string;
  posterUrl: string;
  backdropUrl: string;
  rating: number;
  year: number;
  duration: string;
  country: string;
  pgRating: string;
  genres: string[];
  description: string;
};

export type Episode = {
  id: string;
  title: string;
  thumbnail: string;
  duration?: string;
  isLocked?: boolean;
  isNew?: boolean;
  quality?: string;
  progress?: number;
  seasonId?: string;
  episodeNumber?: number;
};

export type Season = {
  id: string;
  title: string;
  seasonNumber?: number;
};

export type Actor = {
  id: string;
  name: string;
  role: string;
  imageUrl?: string;
};

export type RelatedMovie = {
  id: string;
  title: string;
  year: number;
  genre: string;
  rating: number;
  poster: string;
};

export type GalleryImage = {
  id: string;
  url: string;
  type?: number;
};
