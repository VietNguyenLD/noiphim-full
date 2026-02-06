import type { Metadata } from "next";
import { SITE_NAME } from "@/shared/config/site";
import { buildCanonicalUrl } from "@/shared/lib/seo";
import { PlayerView } from "@/widgets/player/ui/PlayerView";

type PlayerParams = {
  slug: string;
};

export async function generateMetadata({ params }: { params: PlayerParams }): Promise<Metadata> {
  const title = `Xem phim ${params.slug}`;
  return {
    title: `${title} | ${SITE_NAME}`,
    description: "Trang xem phim trực tuyến.",
    alternates: {
      canonical: buildCanonicalUrl(`/movie/${params.slug}`),
    },
    robots: {
      index: false,
      follow: true,
    },
  };
}

export default function PlayerPage() {
  return <PlayerView />;
}
