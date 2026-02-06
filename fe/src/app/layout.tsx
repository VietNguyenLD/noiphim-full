import type { Metadata } from "next";
import { Spline_Sans } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";

import { MasterLayout } from "@/shared/components/layout/MasterLayout";
import {
  DEFAULT_OG_IMAGE,
  SITE_DESCRIPTION,
  SITE_DEFAULT_TITLE,
  SITE_LOCALE,
  SITE_LOCALE_ALTERNATE,
  SITE_NAME,
  SITE_TWITTER_CARD,
  buildAbsoluteUrl,
  getSiteUrl,
} from "@/shared/config/site";
import { ReduxProvider } from "@/store/Providers";

const splineSans = Spline_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: SITE_DEFAULT_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    type: "website",
    locale: SITE_LOCALE,
    alternateLocale: [SITE_LOCALE_ALTERNATE],
    siteName: SITE_NAME,
    title: SITE_DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
    url: buildAbsoluteUrl("/"),
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        alt: SITE_NAME,
      },
    ],
  },
  twitter: {
    card: SITE_TWITTER_CARD,
    title: SITE_DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
};

const DEFAULT_API_BASE = "http://localhost:3000";

type MenuItem = {
  label: string;
  value: string;
  slug?: string;
};

type MenuResponse = {
  movies?: {
    single?: { label: string; type: string };
    series?: { label: string; type: string };
  };
  genres?: Array<{ id?: string; name?: string; slug?: string }>;
  countries?: Array<{ id?: string; name?: string; slug?: string }>;
};

function chunkIntoColumns<T>(items: T[], columns: number) {
  if (columns <= 1) return [items];
  const perColumn = Math.ceil(items.length / columns);
  return Array.from({ length: columns }, (_, index) =>
    items.slice(index * perColumn, (index + 1) * perColumn)
  );
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const getApiBaseUrl = () => {
    const envBase =
      process.env.NEXT_PUBLIC_API_URL ??
      process.env.NEXT_PUBLIC_SITE_URL ??
      process.env.SITE_URL ??
      DEFAULT_API_BASE;
    return envBase.endsWith("/") ? envBase.slice(0, -1) : envBase;
  };

  const fetchMenu = async () => {
    try {
      const base = getApiBaseUrl();
      const response = await fetch(`${base}/menu`, { next: { revalidate: 3600 } });
      if (!response.ok) {
        return { movies: {}, genres: [], countries: [] };
      }
      const json = (await response.json()) as MenuResponse;
      const genres = (json.genres ?? [])
        .map<MenuItem>((item) => ({
          label: item.name ?? "Unknown",
          value: item.slug ?? item.id ?? "",
          slug: item.slug,
        }))
        .filter((item) => Boolean(item.value));
      const countries = (json.countries ?? [])
        .map<MenuItem>((item) => ({
          label: item.name ?? "Unknown",
          value: item.slug ?? item.id ?? "",
          slug: item.slug,
        }))
        .filter((item) => Boolean(item.value));
      return {
        movies: json.movies ?? {},
        genres,
        countries,
      };
    } catch {
      return { movies: {}, genres: [], countries: [] };
    }
  };

  const menu = await fetchMenu();

  const genreGroups = chunkIntoColumns(menu.genres, 4);
  const countryGroups = chunkIntoColumns(menu.countries, 4);
  return (
    <html lang="vi" className={`${splineSans.variable} dark`}>
      <head>
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
        />
      </head>
      <body className="min-h-screen bg-background-dark text-foreground font-sans">
        <ReduxProvider>
          <Suspense fallback={null}>
            <MasterLayout genres={genreGroups} countries={countryGroups} movies={menu.movies ?? {}}>
              {children}
            </MasterLayout>
          </Suspense>
        </ReduxProvider>
      </body>
    </html>
  );
}
