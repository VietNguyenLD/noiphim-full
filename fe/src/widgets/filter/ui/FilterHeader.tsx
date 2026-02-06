import { Breadcrumb } from "@/widgets/filter/ui/Breadcrumb";
import type { FilterState } from "@/widgets/filter/ui/types";

type FilterHeaderProps = {
  filters: FilterState;
  title: string;
  total: number;
};

export function FilterHeader({ title, total }: FilterHeaderProps) {
  return (
    <>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <Breadcrumb
            items={[
              { label: "Trang chủ", href: "/" },
              { label: "Bộ lọc", href: "/filter" },
            ]}
          />
          <h2 className="text-4xl font-black tracking-tight">
            {title} <span className="text-white/40 text-2xl font-normal ml-2">({total} phim)</span>
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-lg font-bold transition-all shadow-lg shadow-primary/20">
            <span className="material-symbols-outlined text-xl">filter_list</span>
            <span>Bộ lọc</span>
          </button>
        </div>
      </div>
    </>
  );
}
