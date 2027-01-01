export type StoryPage = {
  id: number;
  image: string;
  audio: string;
  verse: string;
  video?: string;
  videoAt?: number;
};

export const BOOK_TITLE = "The Little Frog That Yearned to Sing";
export const AUTHOR_CREDIT = "by Audrey Hunt";

/** Resolve media under Vite `base` (e.g. `/little-frog/` on project Pages). */
const media = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;

export const PAGES: StoryPage[] = [
  {
    id: 1,
    image: media("pages/page-01.jpg"),
    audio: media("audio/page-01.mp3"),
    verse: "The Little Frog That Yearned to Sing",
  },
  {
    id: 2,
    image: media("pages/page-02-poster.jpg"),
    audio: media("audio/page-02.mp3"),
    video: media("pages/page-02.mp4"),
    videoAt: 10.16,
    verse:
      "Once there was a little frog. He wished that he could sing. He took 10 vocal lessons. But it did not do a thing. Ribbit... ribbit... ribbet.",
  },
  {
    id: 3,
    image: media("pages/page-03-poster.jpg"),
    audio: media("audio/page-03.mp3"),
    video: media("pages/page-03.mp4"),
    videoAt: 10.09,
    verse:
      "He’d croak and croak the whole day long. And ribbit with all his might. And still, he could not sing a song. He could not get it right.",
  },
  {
    id: 4,
    image: media("pages/page-04-poster.jpg"),
    audio: media("audio/page-04.mp3"),
    video: media("pages/page-04.mp4"),
    videoAt: 11.58,
    verse:
      "“Why, oh, why can I not sing?” He asked the cow one day. “Just listen to my beautiful moo. Then sing it just that way.”",
  },
  {
    id: 5,
    image: media("pages/page-05-poster.jpg"),
    audio: media("audio/page-05.mp3"),
    video: media("pages/page-05.mp4"),
    videoAt: 10.98,
    verse:
      "The little frog, he tried and tried. But not one moo came out. He felt so sad he couldn’t sing. He sat right down to pout.",
  },
  {
    id: 6,
    image: media("pages/page-06-poster.jpg"),
    audio: media("audio/page-06.mp3"),
    video: media("pages/page-06.mp4"),
    videoAt: 11.49,
    verse:
      "“Why, what is wrong?” asked mother bird. “And why are you so sad?” “I want to sing,” replied the frog. “I want to sing so bad.”",
  },
  {
    id: 7,
    image: media("pages/page-07-poster.jpg"),
    audio: media("audio/page-07.mp3"),
    video: media("pages/page-07.mp4"),
    videoAt: 9.06,
    verse:
      "“Well, I will help you, and you’ll see how easy it can be. Just listen to my lovely tone and try to sing on key.”",
  },
  {
    id: 8,
    image: media("pages/page-08-poster.jpg"),
    audio: media("audio/page-08.mp3"),
    video: media("pages/page-08.mp4"),
    videoAt: 10.2,
    verse:
      "The Mother bird sang, oh so sweet. It seemed so easy to do. But when the little frog tried, away the Mother bird flew.",
  },
  {
    id: 9,
    image: media("pages/page-09-poster.jpg"),
    audio: media("audio/page-09.mp3"),
    video: media("pages/page-09.mp4"),
    videoAt: 13.14,
    verse:
      "“I’ve had enough. I’m giving up. I’ll never learn to sing. I cannot moo; I have no tone. My sound it has no ring.”",
  },
  {
    id: 10,
    image: media("pages/page-10-poster.jpg"),
    audio: media("audio/page-10.mp3"),
    video: media("pages/page-10.mp4"),
    videoAt: 11.7,
    verse:
      "Then he heard the wise old owl. “Your voice is pure and true. Sing with joy, dear little frog. Your songs inside of you.”",
  },
  {
    id: 11,
    image: media("pages/page-11-poster.jpg"),
    audio: media("audio/page-11.mp3"),
    video: media("pages/page-11.mp4"),
    videoAt: 10.55,
    verse:
      "Sing out for all the world to hear. Be confident and bold. Don’t worry about what others think. Your story has been told.",
  },
  {
    id: 12,
    image: media("pages/page-12-poster.jpg"),
    audio: media("audio/page-12.mp3"),
    video: media("pages/page-12.mp4"),
    videoAt: 13.5,
    verse:
      "And so the little frog sang with all his heart. His friends all smiled and cheered — a perfect place to start. The End. By Audrey Hunt.",
  },
];
