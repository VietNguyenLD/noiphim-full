import Link from "next/link";
import { MenuDropdown, type MenuItem } from "@/shared/components/layout/HeaderMenuDropdown";

export type MenuGroups = {
  movies: {
    single?: { label: string; type: string };
    series?: { label: string; type: string };
  };
  genres: MenuItem[][];
  countries: MenuItem[][];
};

type NavMenuProps = MenuGroups;

export function NavMenu({ genres, countries, movies }: NavMenuProps) {
  const movieSingle = movies?.single;
  const movieSeries = movies?.series;
  return (
    <nav className="hidden items-center gap-7 lg:flex">
      <Link
        href="/filter?type=single&page=1"
        className="text-[13px] font-bold uppercase tracking-wide text-gray-300 transition-colors hover:text-white"
      >
        {movieSingle?.label ?? "Phim lẻ"}
      </Link>
      <Link
        href="/filter?type=series&page=1"
        className="text-[13px] font-bold uppercase tracking-wide text-gray-300 transition-colors hover:text-white"
      >
        {movieSeries?.label ?? "Phim bộ"}
      </Link>
      <MenuDropdown
        label="Thể loại"
        widthClass="w-[760px]"
        groups={genres}
        buildHref={(value) => `/filter?genre=${encodeURIComponent(value)}`}
      />
      <MenuDropdown
        label="Quốc gia"
        widthClass="w-[560px]"
        groups={countries}
        buildHref={(value) => `/filter?country=${encodeURIComponent(value)}`}
      />
    </nav>
  );
}
