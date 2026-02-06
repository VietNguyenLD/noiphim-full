import type { Metadata } from "next";
import { SITE_DEFAULT_TITLE, SITE_DESCRIPTION } from "@/shared/config/site";
import { buildCanonicalUrl } from "@/shared/lib/seo";
import HomeView from "@/widgets/home/ui/Home";

export const metadata: Metadata = {
  title: SITE_DEFAULT_TITLE,
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: buildCanonicalUrl("/"),
  },
};

export default function Page() {
  return (
    <div className="min-h-screen bg-background-dark text-foreground">
      <HomeView />
    </div>
  );
}
