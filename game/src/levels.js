// Lantern Alley — level table. Coordinates live in one panel's 600x600 space;
// the same point is marked on both pictures, so a find can be clicked on either.
export const PANEL = 600;

export const LEVELS = [
  {
    id: "alley",
    name: "Lantern Alley",
    place: "the night market, just after rain",
    time: 240,
    diffs: [
      { x: 512, y: 74, r: 44, label: "The moon lost its bite" },
      { x: 88, y: 150, r: 40, label: "One upstairs window went dark" },
      { x: 302, y: 158, r: 42, label: "The middle lantern changed its colour" },
      { x: 128, y: 262, r: 52, label: "The noodle sign misspells itself" },
      { x: 196, y: 356, r: 56, label: "A stripe slipped off the awning" },
      { x: 372, y: 448, r: 50, label: "A pickle jar walked away" },
      { x: 486, y: 486, r: 52, label: "The alley cat curled its tail" },
    ],
  },
  {
    id: "harbor",
    name: "Harbor at First Light",
    place: "the fishing dock before the bell",
    time: 270,
    diffs: [
      { x: 96, y: 210, r: 54, label: "The lighthouse repainted itself" },
      { x: 492, y: 96, r: 46, label: "A gull joined the morning patrol" },
      { x: 330, y: 250, r: 58, label: "The big sail changed its number" },
      { x: 206, y: 330, r: 48, label: "The little boat lost its name" },
      { x: 452, y: 392, r: 46, label: "The buoy swapped red for gold" },
      { x: 140, y: 470, r: 52, label: "A fish barrel rolled off the dock" },
      { x: 330, y: 500, r: 50, label: "The dock lantern is still asleep" },
      { x: 522, y: 500, r: 48, label: "The rope coil grew a loop" },
    ],
  },
  {
    id: "tea",
    name: "Tea Garden After Rain",
    place: "the pavilion above the terraces",
    time: 300,
    diffs: [
      { x: 300, y: 128, r: 56, label: "The pavilion roof lost its finial" },
      { x: 108, y: 150, r: 50, label: "A blossom cluster fell early" },
      { x: 510, y: 210, r: 48, label: "A bamboo stalk is missing" },
      { x: 150, y: 330, r: 50, label: "The stone lantern went out" },
      { x: 452, y: 330, r: 54, label: "The paper umbrella turned plum" },
      { x: 300, y: 392, r: 52, label: "A teacup vanished from the tray" },
      { x: 120, y: 500, r: 54, label: "The orange koi turned white" },
      { x: 330, y: 520, r: 50, label: "A stepping stone cracked in two" },
      { x: 512, y: 478, r: 48, label: "The banner lost a stroke" },
    ],
  },
];
