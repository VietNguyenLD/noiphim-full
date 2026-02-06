export type MenuItem = {
  label: string;
  value: string;
};

type MenuDropdownProps = {
  label: string;
  widthClass: string;
  groups: MenuItem[][];
  buildHref?: (value: string) => string;
};

export function MenuDropdown({ label, widthClass, groups, buildHref }: MenuDropdownProps) {
  return (
    <div className="group relative">
      <button
        type="button"
        className="flex items-center gap-1 text-[13px] font-bold uppercase tracking-wide text-gray-300 transition-colors group-hover:text-white"
      >
        {label}
        <span className="material-symbols-outlined text-[18px]">expand_more</span>
      </button>
      <div
        className={`pointer-events-none absolute left-1/2 top-full ${widthClass} -translate-x-1/2 opacity-0 transition-all duration-200 group-hover:pointer-events-auto group-hover:translate-y-1 group-hover:opacity-100`}
      >
        <div className="absolute inset-x-0 -top-6 h-6" />
        <div className="rounded-3xl border border-white/10 bg-[#0f0b0b]/95 p-6 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.9)] backdrop-blur-2xl">
          <div className="grid grid-cols-4 gap-6">
            {groups.map((group, columnIndex) => (
              <div key={`${label}-col-${columnIndex}`} className="space-y-2">
                {group.map((item, itemIndex) => {
                  const href = buildHref ? buildHref(item.value) : "#";
                  return (
                    <a
                      key={`${item.value}-${itemIndex}`}
                      href={href}
                      className="block w-full rounded-xl px-3 py-2 text-left text-[13px] font-semibold text-white/80 transition-colors hover:bg-white/5 hover:text-white"
                    >
                      {item.label}
                    </a>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
