import type { MetadataRoute } from "next";
import { fetchCollections } from "@/entities/movie/api/collections";
import { buildAbsoluteUrl } from "@/shared/config/site";

function dedupeSlugs(values: Array<string | undefined>) {
  const seen = new Set<string>();
  return values.filter((value): value is string => {
    if (!value) return false;
    if (seen.has(value)) return false;
    seen.add(value);
    return true;
  });
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: buildAbsoluteUrl("/"),
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: buildAbsoluteUrl("/filter"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
  ];

  const collections = await fetchCollections(1, 10);
  const slugs = dedupeSlugs(
    collections.flatMap((collection) => collection.movies.map((movie) => movie.slug ?? movie.id))
  );

  const movieRoutes: MetadataRoute.Sitemap = slugs.map((slug) => ({
    url: buildAbsoluteUrl(`/movie/${slug}`),
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...movieRoutes];
}
