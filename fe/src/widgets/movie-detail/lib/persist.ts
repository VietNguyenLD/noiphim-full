"use client";

import type { Movie } from "@/entities/movie/model/types";

export type MovieDetailPayload = {
  movie: Movie;
  savedAt: number;
};

const STORAGE_PREFIX = "movie-detail";

function getStorageKey(id: string) {
  return `${STORAGE_PREFIX}:${id}`;
}

export function saveMovieDetailPayload(movie: Movie) {
  if (typeof window === "undefined") return;
  const payload: MovieDetailPayload = {
    movie,
    savedAt: Date.now(),
  };
  try {
    window.sessionStorage.setItem(getStorageKey(movie.id), JSON.stringify(payload));
    window.sessionStorage.setItem(`${STORAGE_PREFIX}:last`, movie.id);
  } catch {
    // ignore storage errors
  }
}

export function loadMovieDetailPayload(id: string | null): MovieDetailPayload | null {
  if (typeof window === "undefined") return null;
  const storageId = id ?? window.sessionStorage.getItem(`${STORAGE_PREFIX}:last`);
  if (!storageId) return null;

  try {
    const raw = window.sessionStorage.getItem(getStorageKey(storageId));
    if (!raw) return null;
    return JSON.parse(raw) as MovieDetailPayload;
  } catch {
    return null;
  }
}
