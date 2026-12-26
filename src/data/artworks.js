/**
 * Artwork on this site.
 *
 * To add a piece:
 * 1. Put an image in public/images/. A .webp around 1600px wide is a good size.
 *    You can run `npm run optimize` after dropping a JPEG in assets/originals/
 *    if you extend that script, or just export a web image yourself.
 * 2. Copy an object below and update every field.
 * 3. Save. The dev server will refresh. Publish again when you want it live.
 *
 * Paths start with / so they work at the domain root (charlesheath.com)
 * and on any host that serves this site at /.
 *
 * series   Pieces that share a series name are grouped. Use
 *          "The Who’s of Bryson" for the owl series. Use another name,
 *          or leave it off, for other work.
 * featured true lets that piece span the row on wider screens.
 */

export const credit = "© Charles Heath";

export const gallery = [
  {
    id: "owls-on-a-branch",
    title: "Owls on a branch",
    series: "The Who’s of Bryson",
    medium: "Scratchboard-style drawing",
    description:
      "Owls crowd a branch in this drawing: one hangs upside down, and a tiny face looks out of the trunk.",
    alt: "Scratchboard-style drawing of whimsical owls on a branch against swirling blue. One owl hangs upside down, a small owl looks out of a hole in the trunk, and two more perch on the limb.",
    src: "/images/the-whos-of-bryson.webp",
    srcset:
      "/images/the-whos-of-bryson-1000.webp 1000w, /images/the-whos-of-bryson.webp 1500w",
    width: 1500,
    height: 1473,
    featured: true,
  },
];

export const motion = [
  {
    id: "catching-waves",
    title: "Catching Waves",
    caption:
      "A surfing owl shreds a bright ocean wave before coming to rest on a sandy beach.",
    src: "/videos/surfing-owl.mp4",
    poster: "/videos/surfing-owl-poster.jpg",
    width: 720,
    height: 1072,
  },
  {
    id: "rock-and-roll-owl",
    title: "Rock and Roll Owl",
    caption: "A framed electric-guitar owl strums to life right off the studio wall.",
    src: "/videos/guitar-owl.mp4",
    poster: "/videos/guitar-owl-poster.jpg",
    width: 720,
    height: 798,
  },
  {
    id: "holiday-dance",
    title: "Holiday Dance",
    caption: "A festive owl wrapped in Christmas lights dances merrily in falling winter snow.",
    src: "/videos/christmas-owl.mp4",
    poster: "/videos/christmas-owl-poster.jpg",
    width: 464,
    height: 688,
  },
  {
    id: "the-unexpected-flight",
    title: "The Unexpected Flight",
    caption:
      "A sudden gust of wind catches a bunch of colorful balloons and lifts one owl skyward while his friend watches in surprise.",
    src: "/videos/balloon-flight-owl.mp4",
    poster: "/videos/balloon-flight-owl-poster.jpg",
    width: 480,
    height: 640,
  },
  {
    id: "basketball-owl",
    title: "Basketball Owl",
    caption:
      "An owl in round glasses and a basketball uniform dribbles and handles the ball on a wooden court.",
    src: "/videos/basketball-owl.mp4",
    poster: "/videos/basketball-owl-poster.jpg",
    width: 464,
    height: 688,
  },
  {
    id: "bird-and-turtle",
    title: "Bird & Turtle",
    caption:
      "An original painting of a bird and a turtle, brought to life in motion and signed Charles Heath.",
    src: "/videos/bird-and-turtle.mp4",
    poster: "/videos/bird-and-turtle-poster.jpg",
    width: 720,
    height: 960,
  },
  {
    id: "reverence-at-the-manger",
    title: "Reverence at the Manger",
    caption:
      "Six of Charles’s original drawings, brought to life in 3D, gather quietly around a manger scene.",
    src: "/videos/nativity-owls-3d.mp4",
    poster: "/videos/nativity-owls-3d-poster.jpg",
    width: 960,
    height: 720,
  },
  {
    id: "midnight-blue-lights",
    title: "Midnight Blue Lights",
    caption:
      "The four original Who’s, brought to life in 3D, fly through glowing blue lights.",
    src: "/videos/blue-lights-3d-owls.mp4",
    poster: "/videos/blue-lights-3d-owls-poster.jpg",
    width: 720,
    height: 1280,
  },
];

export const collection = [
  {
    id: "hinnant-2023-meritage",
    title: "2023 Meritage",
    medium: "Hinnant Family Vineyards · Charles Heath Collection",
    description:
      "A guitar-playing owl on the 2023 Meritage label. Handwriting on the glass reads Enjoy… Charles Heath.",
    alt: "A hand holding a green wine bottle outdoors. The white label shows a scratchboard owl playing a guitar and reads Hinnant Family Vineyards, 2023 Meritage, Unfiltered, Charles Heath Collection. Handwriting on the glass reads Enjoy… Charles Heath.",
    src: "/images/hinnant-2023-meritage.webp",
    srcset:
      "/images/hinnant-2023-meritage-900.webp 900w, /images/hinnant-2023-meritage.webp 1500w",
    width: 1500,
    height: 2000,
  },
];
