/** Ringotchi's OLED (128x64), drawn with the cat sprites from its firmware
 *  (ringotchi-sprites.ts, github.com/Almo-ond-tech/ringotchi), laid out like
 *  the firmware's render(): the button labels top left, the cat in the
 *  middle, the age top right and four stat bars at the bottom. The three
 *  buttons (top to bottom) feed it, play with it and put it to sleep, with
 *  the firmware's numbers; the stats drop over time. The fourth control, the
 *  rotary encoder (bath), can't be clicked on the page, so the cat gets a
 *  scrub by itself when it's dirty. */
import { SPRITES } from "./ringotchi-sprites";
import { drawBitmap, type Screen, type Pixels } from "./screen";

const sprite = (name: string) =>
  Uint8Array.from(atob(SPRITES[name]), (c) => c.charCodeAt(0));

const MOODS = {
  happy: sprite("petHappy"),
  neutral: sprite("petNeutral"),
  sad: sprite("petsad"),
  sleep: sprite("petSleep"),
  dirty: sprite("petDirty"),
};

/** Stats drop by DECAY every this many ms (firmware: 2 every 15 s; faster
 *  here so a visitor sees them move). */
const DECAY_MS = 3000;
const DECAY = 1;
/** How long a scrub message stays up (ms). */
const BATH_MS = 2500;

/** 5x7 glyphs (GFX classic font shapes) for the firmware's labels; screen.ts
 *  only has the stat letters. Rows top to bottom, 5 bits. */
const FONT: Record<string, number[]> = {
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  G: [14, 17, 16, 23, 17, 17, 15],
  H: [17, 17, 17, 31, 17, 17, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  N: [17, 17, 25, 21, 19, 17, 17],
  P: [30, 17, 17, 30, 16, 16, 16],
  S: [15, 16, 16, 14, 1, 1, 30],
  U: [17, 17, 17, 17, 17, 17, 14],
  Y: [17, 17, 10, 4, 4, 4, 4],
  a: [0, 0, 14, 1, 15, 17, 15],
  b: [16, 16, 22, 25, 17, 17, 30],
  c: [0, 0, 14, 16, 16, 17, 14],
  d: [1, 1, 13, 19, 17, 17, 15],
  e: [0, 0, 14, 17, 31, 16, 14],
  f: [6, 9, 8, 28, 8, 8, 8],
  g: [0, 15, 17, 17, 15, 1, 14],
  h: [16, 16, 22, 25, 17, 17, 17],
  l: [12, 4, 4, 4, 4, 4, 14],
  p: [0, 0, 30, 17, 30, 16, 16],
  r: [0, 0, 22, 25, 16, 16, 16],
  s: [0, 0, 14, 16, 14, 1, 30],
  t: [8, 8, 28, 8, 8, 9, 6],
  u: [0, 0, 17, 17, 17, 19, 13],
  y: [0, 0, 17, 17, 15, 1, 14],
  "[": [14, 8, 8, 8, 8, 8, 14],
  "]": [14, 2, 2, 2, 2, 2, 14],
  ":": [0, 12, 12, 0, 12, 12, 0],
  "0": [14, 17, 19, 21, 25, 17, 14],
  "1": [4, 12, 4, 4, 4, 4, 14],
  "2": [14, 17, 1, 2, 4, 8, 31],
  "3": [31, 2, 4, 2, 1, 17, 14],
  "4": [2, 6, 10, 18, 31, 2, 2],
  "5": [31, 16, 30, 1, 1, 17, 14],
  "6": [6, 8, 16, 30, 17, 17, 14],
  "7": [31, 1, 2, 4, 8, 8, 8],
  "8": [14, 17, 17, 14, 17, 17, 14],
  "9": [14, 17, 17, 15, 1, 2, 12],
};
function text(px: Pixels, x: number, y: number, s: string) {
  [...s].forEach((c, n) =>
    FONT[c]?.forEach((row, j) => {
      for (let i = 0; i < 5; i++)
        if (row & (16 >> i)) px.set(x + n * 6 + i, y + j, 1);
    }),
  );
}

/** The firmware's drawBar: a 90x3 outline, filled to the value. */
function bar(px: Pixels, x: number, y: number, value: number) {
  const w = 90, h = 3;
  const fill = Math.round((value / 100) * w);
  for (let i = 0; i < w; i++)
    for (let j = 0; j < h; j++)
      if (i < fill || j === 0 || j === h - 1 || i === 0 || i === w - 1)
        px.set(x + i, y + j, 1);
}

/** A 32x32 dollar sign for the scroll story's funding stop (the firmware has
 *  none), in the sprites' 1-bit format. */
const DOLLAR = (() => {
  const rows = [
    "...............##...............",
    "...............##...............",
    "..........############..........",
    "........################........",
    ".......#####..##....#####.......",
    "......####....##......###.......",
    "......####....##................",
    "......####....##................",
    ".......#####..##................",
    "........##########..............",
    "..........############..........",
    "..............##########........",
    "...............##..######.......",
    "...............##....#####......",
    "...............##.....####......",
    "......###......##.....####......",
    ".......#####...##...#####.......",
    "........################........",
    "..........############..........",
    "...............##...............",
    "...............##...............",
  ];
  const data = new Uint8Array(128);
  rows.forEach((row, j) =>
    [...row].forEach((c, i) => {
      if (c === "#") data[(j + 5) * 4 + (i >> 3)] |= 0x80 >> (i & 7);
    }),
  );
  return data;
})();

export function createScreen(): Screen {
  const pet = { hunger: 70, happiness: 70, energy: 70, hygiene: 70 };
  let forced: Uint8Array | null = null;
  let lastDecay = 0;
  let bathUntil = 0;
  let born = 0;

  const clamp = (v: number) => Math.max(0, Math.min(100, v));

  return {
    story(face) {
      forced =
        face === "dollar" ? DOLLAR
        : face === "happy" ? MOODS.happy
        : face === "sad" ? MOODS.sad
        : face === "sleep" ? MOODS.sleep
        : face === "neutral" ? MOODS.neutral
        : null;
    },

    // The firmware's numbers (handleButtons in Tamagotchi.ino).
    press(i) {
      if (i === 0) {
        pet.hunger = clamp(pet.hunger + 8);
        pet.energy = clamp(pet.energy + 5);
      } else if (i === 1) {
        pet.happiness = clamp(pet.happiness + 8);
        pet.energy = clamp(pet.energy - 5);
      } else {
        pet.energy = clamp(pet.energy + 10);
      }
    },

    draw(px, now) {
      if (!born) born = now;
      if (now - lastDecay > DECAY_MS) {
        lastDecay = now;
        pet.hunger = clamp(pet.hunger - DECAY);
        pet.happiness = clamp(pet.happiness - DECAY);
        pet.energy = clamp(pet.energy - DECAY);
        pet.hygiene = clamp(pet.hygiene - DECAY);
      }
      // Nobody can turn the encoder here: a scrub when it gets dirty.
      if (pet.hygiene < 30 && now > bathUntil) {
        bathUntil = now + BATH_MS;
        pet.hygiene = clamp(pet.hygiene + 40);
        pet.energy = clamp(pet.energy - 5);
      }

      const { hunger, happiness, energy, hygiene } = pet;
      const image =
        forced ??
        (energy < 40 ? MOODS.sleep
        : hygiene < 30 ? MOODS.dirty
        : hunger < 30 || happiness < 30 ? MOODS.sad
        : happiness > 60 && energy > 60 ? MOODS.happy
        : MOODS.neutral);
      drawBitmap(px, 56, 2, image, 32, 32);

      text(px, 0, 39, "HUN");
      bar(px, 24, 41, hunger);
      text(px, 0, 46, "HAP");
      bar(px, 24, 48, happiness);
      text(px, 0, 53, "ENG");
      bar(px, 24, 55, energy);
      text(px, 0, 60, "HYG");
      bar(px, 24, 62, hygiene);

      // Age in minutes, like the firmware (it adds 0.25 every 15 s).
      text(px, 95, 2, `Age:${Math.floor((now - born) / 60000)}`);

      text(px, 2, 2, "[Feed]");
      text(px, 2, 11, "[Play]");
      text(px, 2, 20, "[Sleep]");
      text(px, 92, 12, "[Bath]");
      if (now < bathUntil) {
        text(px, 92, 22, "Scrub");
      }
    },
  };
}
