/* eslint-disable @next/next/no-img-element */
import type { Actor } from "@/widgets/movie-detail/model/types";

interface CastListProps {
  actors: Actor[];
}

export function CastList({ actors }: CastListProps) {
  return (
    <section className="mx-auto max-w-7xl border-t border-white/5 px-6 py-8 lg:px-12">
      <h3 className="mb-6 text-xl font-bold">Diễn viên</h3>
      <div className="hide-scrollbar flex gap-6 overflow-x-auto pb-4 md:gap-10">
        {actors.map((actor, index) => (
          <div
            key={`${actor.id}-${index}`}
            className="group flex shrink-0 cursor-pointer flex-col items-center gap-3"
          >
            <div className="rounded-full border-2 border-primary/20 p-0.5 transition-all group-hover:border-primary">
              <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-surface-dark text-xs font-bold uppercase md:h-20 md:w-20">
                {actor.imageUrl ? (
                  <img
                    src={actor.imageUrl}
                    alt={actor.name}
                    className="h-full w-full rounded-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                ) : (
                  <span className="text-white/80">{actor.name.slice(0, 2)}</span>
                )}
              </div>
            </div>
            <div className="text-center">
              <p className="text-[10px] font-semibold text-white/90 transition-colors group-hover:text-primary md:text-xs">
                {actor.name}
              </p>
              <p className="text-[9px] uppercase tracking-tighter text-muted">{actor.role}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
