import type { Episode, ShowInfo } from "@/widgets/player/model/types";
import { EpisodeStatus } from "@/widgets/player/model/types";

export const SHOW_INFO: ShowInfo = {
  title: "The Last Signal",
  genres: ["Khoa học viễn tưởng", "Giật gân", "Hành động"],
  quality: "FHD",
  audio: "5.1",
};

export const EPISODES: Episode[] = [
  {
    id: "ep-1",
    title: "Tín hiệu",
    duration: "48m",
    thumbnail: "/feed-1.jpg",
    videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    season: 1,
    number: 1,
    status: EpisodeStatus.WATCHED,
    progress: 100,
  },
  {
    id: "ep-2",
    title: "Tiếng gọi bóng đêm",
    duration: "46m",
    thumbnail: "/feed-2.jpg",
    videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    season: 1,
    number: 2,
    status: EpisodeStatus.NEXT,
    progress: 35,
  },
  {
    id: "ep-3",
    title: "Kẻ thứ hai",
    duration: "52m",
    thumbnail: "/feed-3.jpg",
    videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
    season: 1,
    number: 3,
    status: EpisodeStatus.LOCKED,
  },
  {
    id: "ep-4",
    title: "Vùng tối",
    duration: "50m",
    thumbnail: "/feed-4.jpg",
    season: 1,
    number: 4,
    status: EpisodeStatus.LOCKED,
  },
  {
    id: "ep-5",
    title: "Bức tường im lặng",
    duration: "49m",
    thumbnail: "/feed-2.jpg",
    season: 1,
    number: 5,
    status: EpisodeStatus.LOCKED,
  },
];
