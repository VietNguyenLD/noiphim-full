import Link from "next/link";

type BreadcrumbItem = {
  label: string;
  href?: string;
};

type BreadcrumbProps = {
  items: BreadcrumbItem[];
};

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav className="flex items-center gap-2 text-xs text-white/40 mb-2">
      {items.map((item, index) => (
        <div key={`${item.label}-${index}`} className="flex items-center gap-2">
          {item.href ? (
            <Link className="hover:text-white" href={item.href}>
              {item.label}
            </Link>
          ) : (
            <span className="text-white/60">{item.label}</span>
          )}
          {index < items.length - 1 ? (
            <span className="material-symbols-outlined text-[10px]">chevron_right</span>
          ) : null}
        </div>
      ))}
    </nav>
  );
}
