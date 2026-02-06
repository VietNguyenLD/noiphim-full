"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Movie } from "@/entities/movie/model/types";
import { saveMovieDetailPayload } from "@/widgets/movie-detail/lib/persist";

type HeroSliderProps = {
  slides: HeroSlide[];
};

export type HeroSlide = {
  movie: Movie;
  headline?: string | null;
  subhead?: string | null;
  ctaText?: string | null;
  originCountry?: string | null;
};

const AUTO_SLIDE_INTERVAL_MS = 6000;
const MAX_HERO_MOVIES = 6;

function buildSubtitle(slide: HeroSlide) {
  if (slide.subhead) return slide.subhead;
  const genres = slide.movie.genres.slice(0, 2).join(", ");
  const year = slide.movie.year ? `${slide.movie.year}` : "";
  const originCountry = slide.originCountry ?? "";
  const parts = [genres, year, originCountry].filter(Boolean);
  return parts.length > 0 ? parts.join(" • ") : "Đang cập nhật";
}

export function HeroSlider({ slides }: HeroSliderProps) {
  const heroSlides = useMemo(() => slides.slice(0, MAX_HERO_MOVIES), [slides]);
  const [activeIndex, setActiveIndex] = useState(0);

  const hasSlides = heroSlides.length > 0;
  const safeActiveIndex = hasSlides ? activeIndex % heroSlides.length : 0;
  const activeSlide = hasSlides ? heroSlides[safeActiveIndex] : null;
  const activeMovie = activeSlide?.movie ?? null;
  const detailHref = activeMovie ? `/movie/${activeMovie.slug ?? activeMovie.id}` : "#";

  useEffect(() => {
    if (heroSlides.length <= 1) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prevIndex) => (prevIndex + 1) % heroSlides.length);
    }, AUTO_SLIDE_INTERVAL_MS);

    return () => {
      window.clearInterval(timer);
    };
  }, [heroSlides]);

  return (
    <section className="relative aspect-video min-h-96 max-h-[70vh] w-full overflow-hidden md:aspect-[21/9]">
      {hasSlides ? (
        <div className="absolute inset-0">
          {heroSlides.map((slide, index) => {
            const isActive = index === safeActiveIndex;

            const movie = slide.movie;

            return (
              <div
                key={`${movie.id}-${index}`}
                className={`absolute inset-0 bg-no-repeat bg-cover bg-center transition-opacity duration-700 ${
                  isActive ? "opacity-100" : "opacity-0"
                }`}
                style={{ backgroundImage: `url("${movie.slider ?? movie.backdrop}")` }}
                aria-hidden={!isActive}
              >
                <div className="hero-gradient absolute inset-0" />
              </div>
            );
          })}
        </div>
      ) : (
        <div className="hero-gradient absolute inset-0 bg-background-dark" />
      )}

      <div className="relative flex h-full max-w-5xl flex-col justify-center gap-4 px-4 md:px-12">
        {activeMovie ? (
          <>
            <div className="flex items-center gap-4">
              <span className="rounded bg-primary px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-white">
                Hot Trending
              </span>
              <div className="flex items-center gap-4 text-sm font-medium text-gray-300">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined fill-1 text-base text-yellow-500">
                    star
                  </span>
                  {activeMovie.rating}
                </span>
                <span>{activeMovie.year}</span>
                <span className="h-1 w-1 rounded-full bg-gray-500" />
                <span className=" hidden md:block ">
                  {activeMovie.genres.slice(0, 2).join(", ")}
                </span>
              </div>
            </div>
            <span className=" block md:hidden ">{activeMovie.genres.slice(0, 2).join(", ")}</span>
            <h2 className="text-2xl font-black uppercase leading-tight tracking-tighter text-white drop-shadow-2xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl">
              {activeSlide?.headline ?? activeMovie.title}
            </h2>

            <p className="line-clamp-3 max-w-2xl text-xs font-medium leading-relaxed text-gray-300 sm:text-sm md:text-base lg:text-lg">
              {activeMovie.description && activeMovie.description !== "Chưa có mô tả."
                ? activeMovie.description
                : activeSlide
                  ? buildSubtitle(activeSlide)
                  : "Đang cập nhật"}
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-3 sm:mt-4">
              <Link
                href={activeMovie ? `/play/${activeMovie.slug ?? activeMovie.id}?view=player` : "#"}
                onClick={() => {
                  if (activeMovie) {
                    saveMovieDetailPayload(activeMovie);
                  }
                }}
                className="flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-[11px] font-bold text-white shadow-xl shadow-primary/40 transition-all hover:scale-105 active:scale-95 sm:h-11 sm:px-6 sm:text-xs lg:h-12 lg:px-7 lg:text-sm xl:h-14 xl:px-10"
              >
                <span className="material-symbols-outlined fill-1">play_arrow</span>
                <span>{activeSlide?.ctaText ?? "XEM NGAY"}</span>
              </Link>

              <Link
                href={detailHref}
                onClick={() => {
                  if (activeMovie) {
                    saveMovieDetailPayload(activeMovie);
                  }
                }}
                className="flex h-10 items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/10 px-4 text-[11px] font-bold text-white backdrop-blur-md transition-all hover:bg-white/20 sm:h-11 sm:px-6 sm:text-xs lg:h-12 lg:px-7 lg:text-sm xl:h-14 xl:px-10"
              >
                <span className="material-symbols-outlined">info</span>
                <span>CHI TIẾT</span>
              </Link>
            </div>
          </>
        ) : (
          <div className="max-w-xl">
            <h2 className="text-4xl font-black uppercase tracking-tight text-white md:text-6xl">
              StreamFlow
            </h2>
            <p className="mt-3 text-sm font-medium text-zinc-300 md:text-base">
              Hiện chưa có dữ liệu để hiển thị.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
