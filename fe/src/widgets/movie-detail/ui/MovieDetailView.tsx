import type {
  Actor,
  Episode,
  GalleryImage,
  MovieDetail,
  Season,
  RelatedMovie,
} from "@/widgets/movie-detail/model/types";
import { CastList } from "@/widgets/movie-detail/ui/CastList";
import { EpisodeList } from "@/widgets/movie-detail/ui/EpisodeList";
import { MovieHero } from "@/widgets/movie-detail/ui/MovieHero";
import { RelatedMovies } from "@/widgets/movie-detail/ui/RelatedMovies";

type MovieDetailViewProps = {
  movie: MovieDetail;
  episodes: Episode[];
  seasons?: Season[];
  actors: Actor[];
  galleryImages?: GalleryImage[];
  relatedMovies: RelatedMovie[];
};

export function MovieDetailView({
  movie,
  episodes,
  seasons = [],
  actors,
  galleryImages = [],
  relatedMovies,
}: MovieDetailViewProps) {
  return (
    <div className="w-full">
      <MovieHero movie={movie} />
      <EpisodeList
        episodes={episodes}
        seasons={seasons}
        galleryImages={galleryImages}
        playHref={`/play/${movie.slug ?? movie.id}`}
      />
      <CastList actors={actors} />
      {relatedMovies.length > 0 ? <RelatedMovies movies={relatedMovies} /> : null}
    </div>
  );
}
