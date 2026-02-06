import type { Actor, Episode, MovieDetail, RelatedMovie } from "@/widgets/movie-detail/model/types";

export const MOVIE_DATA: MovieDetail = {
  id: "the-last-signal",
  title: "The Last Signal",
  originalTitle: "The Last Signal",
  slug: "the-last-signal",
  posterUrl: "/feed-4.jpg",
  backdropUrl: "/feed-3.jpg",
  rating: 8.6,
  year: 2025,
  duration: "2h 18m",
  country: "Mỹ",
  pgRating: "PG-13",
  genres: ["Khoa học viễn tưởng", "Giật gân", "Hành động"],
  description:
    "Khi một tín hiệu bí ẩn xuất hiện từ khoảng không sâu thẳm, một đội kỹ sư và nhà khoa học phải chạy đua với thời gian để giải mã nó, trước khi thế giới rơi vào hỗn loạn.",
};

export const EPISODES: Episode[] = [
  {
    id: "ep-1",
    title: "Tập 1: Tín hiệu",
    duration: "48m",
    thumbnail: "/feed-1.jpg",
    isNew: true,
    quality: "FHD",
    progress: 35,
  },
  {
    id: "ep-2",
    title: "Tập 2: Bức tường im lặng",
    duration: "46m",
    thumbnail: "/feed-2.jpg",
    quality: "FHD",
    progress: 0,
  },
  {
    id: "ep-3",
    title: "Tập 3: Vùng tối",
    duration: "52m",
    thumbnail: "/feed-3.jpg",
    quality: "FHD",
    progress: 0,
  },
  {
    id: "ep-4",
    title: "Tập 4: Phản ứng dây chuyền",
    duration: "50m",
    thumbnail: "/feed-4.jpg",
    isLocked: true,
    quality: "FHD",
    progress: 0,
  },
  {
    id: "ep-5",
    title: "Tập 5: Ngày không tín hiệu",
    duration: "53m",
    thumbnail: "/feed-2.jpg",
    isLocked: true,
    quality: "FHD",
    progress: 0,
  },
];

export const ACTORS: Actor[] = [
  {
    id: "actor-1",
    name: "Sofia Martinez",
    role: "Dr. Ava Lin",
    imageUrl: "/avatar-1.jpg",
  },
  {
    id: "actor-2",
    name: "Kai Nakamura",
    role: "Elias Porter",
    imageUrl: "/avatar-2.jpg",
  },
  {
    id: "actor-3",
    name: "Noah Reid",
    role: "Mason Cole",
    imageUrl: "/avatar-3.jpg",
  },
  {
    id: "actor-4",
    name: "Lena Park",
    role: "Hana Yoon",
    imageUrl: "/avatar-1.jpg",
  },
  {
    id: "actor-5",
    name: "Mateo Silva",
    role: "Rafael Cruz",
    imageUrl: "/avatar-2.jpg",
  },
];

export const RELATED_MOVIES: RelatedMovie[] = [
  {
    id: "rel-1",
    title: "Echoes of Titan",
    year: 2024,
    genre: "Sci-Fi",
    rating: 8.1,
    poster: "/feed-1.jpg",
  },
  {
    id: "rel-2",
    title: "Midnight Protocol",
    year: 2023,
    genre: "Thriller",
    rating: 7.9,
    poster: "/feed-2.jpg",
  },
  {
    id: "rel-3",
    title: "Neon Divide",
    year: 2025,
    genre: "Action",
    rating: 8.4,
    poster: "/feed-3.jpg",
  },
  {
    id: "rel-4",
    title: "Signal Rift",
    year: 2022,
    genre: "Mystery",
    rating: 7.6,
    poster: "/feed-4.jpg",
  },
  {
    id: "rel-5",
    title: "Gravity Lane",
    year: 2024,
    genre: "Adventure",
    rating: 7.8,
    poster: "/feed-2.jpg",
  },
  {
    id: "rel-6",
    title: "Afterglow City",
    year: 2021,
    genre: "Drama",
    rating: 7.4,
    poster: "/feed-1.jpg",
  },
];
