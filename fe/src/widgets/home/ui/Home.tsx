import { fetchCollections } from "@/entities/movie/api/collections";
import { fetchHomeSlider } from "@/entities/movie/api/slider";
import MovieCard from "@/entities/movie/ui/MovieCard";
import { fetchHomepageTopics } from "@/entities/topic/api/topics";
import { ROPHIM_COLLECTIONS } from "@/shared/config/constants";
import { HeroSlider } from "@/widgets/home/ui/HeroSlider";

export default async function Home() {
  const [sections, topics, sliderItems] = await Promise.all([
    fetchCollections(ROPHIM_COLLECTIONS.DEFAULT_PAGE, ROPHIM_COLLECTIONS.DEFAULT_LIMIT),
    fetchHomepageTopics(),
    fetchHomeSlider(),
  ]);

  return (
    <div className="w-full">
      <HeroSlider slides={sliderItems} />

      <section className="relative z-10 -mt-10 px-4 md:px-12">
        <div className="hide-scrollbar flex gap-3 overflow-x-auto py-4">
          {topics.map((topic, idx) => (
            <button
              key={topic.id}
              type="button"
              style={{ display: "none" }}
              className={` flex h-11 shrink-0 items-center justify-center rounded-full px-8 text-xs font-black uppercase tracking-widest transition-all ${
                idx === 0
                  ? "bg-primary text-white shadow-lg shadow-primary/30"
                  : "border border-white/5 bg-surface-dark/80 text-gray-400 backdrop-blur-md hover:border-white/20 hover:text-white"
              }`}
            >
              {topic.name}
            </button>
          ))}
        </div>
      </section>

      <div className="space-y-14 pb-16">
        {sections.map((section) => (
          <section key={section.id} className="py-2">
            <div className="mb-6 flex items-center justify-between px-4 md:px-12">
              <h3 className="flex items-center gap-3 text-xl font-black tracking-tight md:text-2xl">
                <span className="h-7 w-1.5 rounded-full bg-primary" />
                {section.name}
              </h3>

              <button
                type="button"
                className="flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.2em] text-primary hover:brightness-125"
              >
                Xem tất cả
                <span className="material-symbols-outlined text-sm">chevron_right</span>
              </button>
            </div>

            <div className="hide-scrollbar flex gap-5 overflow-x-auto px-4 pb-6 md:px-12">
              {section.movies.map((movie) => (
                <MovieCard key={`${section.id}-${movie.id}`} movie={movie} />
              ))}
            </div>
          </section>
        ))}

        {sections.length === 0 ? (
          <div className="px-4 text-xs font-bold uppercase tracking-[0.2em] text-gray-500 md:px-12">
            Không có dữ liệu phim từ server.
          </div>
        ) : null}
      </div>
    </div>
  );
}
