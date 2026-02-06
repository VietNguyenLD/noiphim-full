// src/shared/config/constants.ts
export const APP_NAME = "StreamFlow";

export const STORAGE_KEYS = {
  ACCESS_TOKEN: "accessToken",
};

export const PAGINATION = {
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
};

export const ROPHIM_COLLECTIONS = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 8,
  MAX_LIMIT: 20,
};

export const ROPHIM_IMAGE = {
  POSTER_PATH_SEGMENTS: 2,
  POSTER_SIZE: "400-0",
  BACKDROP_SIZE: "1280-720",
  SLIDER_SIZE: "1920-0",
} as const;
