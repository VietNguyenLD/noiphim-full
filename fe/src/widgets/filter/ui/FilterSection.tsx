import { FilterDropdown } from "@/widgets/filter/ui/FilterDropdown";
import type { FilterOption, FilterState } from "@/widgets/filter/ui/types";

type FilterSectionProps = {
  filters: FilterState;
  genres: FilterOption[];
  countries: FilterOption[];
  selectedGenreLabel: string;
  selectedCountryLabel: string;
  years: string[];
  statuses: string[];
  sorts: string[];
  onFilterChange: (key: keyof FilterState, value: string) => void;
  onRemoveFilter: (key: keyof FilterState) => void;
  onClearAll: () => void;
};

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <div className="flex items-center gap-1.5 bg-primary px-3 py-1.5 rounded-lg text-xs font-bold shadow-lg shadow-primary/20">
      <span>{label}</span>
      <span
        className="material-symbols-outlined text-sm cursor-pointer hover:scale-125 transition-transform"
        onClick={onRemove}
      >
        close
      </span>
    </div>
  );
}

export function FilterSection({
  filters,
  genres,
  countries,
  selectedGenreLabel,
  selectedCountryLabel,
  years,
  statuses,
  sorts,
  onFilterChange,
  onRemoveFilter,
  onClearAll,
}: FilterSectionProps) {
  const isActive = (key: keyof FilterState, defaultValue: string) => {
    return filters[key] !== defaultValue;
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-6 mb-8">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <FilterDropdown
          label="Loại phim"
          value={filters.status}
          options={statuses}
          onChange={(value) => onFilterChange("status", value)}
        />
        <FilterDropdown
          label="Thể loại"
          value={filters.genre}
          options={genres}
          onChange={(value) => onFilterChange("genre", value)}
        />
        <FilterDropdown
          label="Quốc gia"
          value={filters.country}
          options={countries}
          onChange={(value) => onFilterChange("country", value)}
        />
        <FilterDropdown
          label="Năm"
          value={filters.year}
          options={years}
          onChange={(value) => onFilterChange("year", value)}
        />
        <FilterDropdown
          label="Sắp xếp"
          value={filters.sort}
          options={sorts}
          onChange={(value) => onFilterChange("sort", value)}
        />
      </div>

      <div className="flex flex-wrap gap-2 mt-6 pt-6 border-t border-white/10">
        <span className="text-xs font-bold text-white/40 py-1.5 mr-2 self-center uppercase">
          Đang chọn:
        </span>

        {isActive("genre", "all") ? (
          <FilterChip label={selectedGenreLabel} onRemove={() => onRemoveFilter("genre")} />
        ) : null}

        {isActive("country", "all") ? (
          <FilterChip label={selectedCountryLabel} onRemove={() => onRemoveFilter("country")} />
        ) : null}

        {isActive("year", "Tất cả năm") ? (
          <FilterChip label={filters.year} onRemove={() => onRemoveFilter("year")} />
        ) : null}

        {isActive("status", "Tất cả") ? (
          <FilterChip label={filters.status} onRemove={() => onRemoveFilter("status")} />
        ) : null}

        {isActive("sort", "Mới nhất") ? (
          <FilterChip label={filters.sort} onRemove={() => onRemoveFilter("sort")} />
        ) : null}

        <button
          onClick={onClearAll}
          className="text-xs font-bold text-primary hover:underline ml-2 transition-colors"
        >
          Xóa tất cả bộ lọc
        </button>
      </div>
    </div>
  );
}
