"use client";

import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { useMemo } from "react";
import { Footer } from "@/shared/components/layout/Footer";
import { Header } from "@/shared/components/layout/Header";
import type { MenuGroups } from "@/shared/components/layout/HeaderMenu";
import { MobileNav } from "@/shared/components/MobileNav";

type MasterLayoutProps = MenuGroups & {
  children: ReactNode;
};

function BackToTopButton() {
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="group fixed bottom-24 right-6 z-[90] flex size-14 items-center justify-center rounded-full border border-white/10 bg-primary text-white shadow-2xl shadow-primary/40 transition-all hover:scale-110 active:scale-95 md:bottom-12 md:right-12"
      aria-label="Back to top"
    >
      <span className="material-symbols-outlined transition-transform group-hover:-translate-y-1">
        arrow_upward
      </span>
    </button>
  );
}

export function MasterLayout({ children, genres, countries, movies }: MasterLayoutProps) {
  const searchParams = useSearchParams();
  const currentView = useMemo(() => searchParams.get("view"), [searchParams]);
  const isPlayerView = currentView === "player";

  return (
    <div className="flex min-h-screen flex-col bg-background-dark text-foreground">
      {!isPlayerView ? <Header genres={genres} countries={countries} movies={movies} /> : null}

      <main className="flex-1">{children}</main>

      {!isPlayerView ? (
        <>
          <Footer />
          <div className="md:hidden">
            <MobileNav />
          </div>
          <BackToTopButton />
        </>
      ) : null}
    </div>
  );
}
