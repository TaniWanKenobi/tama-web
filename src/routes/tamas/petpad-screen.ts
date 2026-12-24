/** PetPad's OLED (128x64), drawn like its firmware's main screen
 *  (github.com/Videocraft10/PetPad, PetPad_Firm.ino): Kona the dog
 *  (petpad-sprites.ts) on the right, LIF / LOV / HUN / ENE on the left and
 *  "[Feed] [Play] [Sleep]" along the bottom. The three buttons, left to
 *  right, feed, play and sleep with the firmware's numbers; the stats drop
 *  every tick and life follows them, as on the device. */
import { SPRITES } from "./petpad-sprites";
import { drawBitmap, type Pixels, type Screen } from "./screen";

const sprite = (name: string) =>
  Uint8Array.from(atob(SPRITES[name]), (c) => c.charCodeAt(0));
const KONA = {
  happy: sprite("Kona_Happy"),
  neutral: sprite("Kona_Neutral"),
  sad: sprite("Kona_Sad"),
  sleep: sprite("Kona_Sleep"),
};

/** 5x7 glyphs for the firmware's text (GFX classic font shapes), rows top
 *  to bottom, 5 bits each. */
const FONT: Record<string, number[]> = {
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
  "-": [0, 0, 0, 31, 0, 0, 0],
  "[": [14, 8, 8, 8, 8, 8, 14],
  "]": [14, 2, 2, 2, 2, 2, 14],
  E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  H: [17, 17, 17, 31, 17, 17, 17],
  I: [14, 4, 4, 4, 4, 4, 14],
  L: [16, 16, 16, 16, 16, 16, 31],
  N: [17, 17, 25, 21, 19, 17, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  S: [15, 16, 16, 14, 1, 1, 30],
  U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4],
  a: [0, 0, 14, 1, 15, 17, 15],
  d: [1, 1, 13, 19, 17, 17, 15],
  e: [0, 0, 14, 17, 31, 16, 14],
  l: [12, 4, 4, 4, 4, 4, 14],
  p: [0, 0, 30, 17, 30, 16, 16],
  y: [0, 0, 17, 17, 15, 1, 14],
};
function text(px: Pixels, x: number, y: number, s: string) {
  [...s].forEach((c, n) =>
    FONT[c]?.forEach((row, j) => {
      for (let i = 0; i < 5; i++)
        if (row & (16 >> i)) px.set(x + n * 6 + i, y + j, 1);
    }),
  );
}

/** A 32x32 dollar sign for the scroll story's funding stop (the firmware
 *  has none), in the sprites' 1-bit format. */
const DOLLAR = (() => {
  const rows = [
    "...............##...............",
    "...............##...............",
    "..........############..........",
    "........################........",
    ".......#####..##....#####.......",
    "......####....##......###.......",
    "......####....##................",
    ".......#####..##................",
    "........##########..............",
    "..........############..........",
    "..............##########........",
    "...............##..######.......",
    "...............##....#####......",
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
      if (c === "#") data[(j + 6) * 4 + (i >> 3)] |= 0x80 >> (i & 7);
    }),
  );
  return data;
})();

/** The firmware's tick (ms): every stat drops by one. */
const TICK_MS = 5000;
/** How long Kona naps after the sleep button (the firmware has no nap
 *  animation; its unused sleep sprite shows here). */
const NAP_MS = 2500;

export function createScreen(): Screen {
  // Close to the firmware's start (80 / 50 / 80 / 100), a little happier.
  const pet = { hunger: 80, love: 76, energy: 80, life: 100 };
  let forced: Uint8Array | null = null;
  let lastTick = 0;
  let napUntil = 0;
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

  return {
    story(face) {
      forced =
        face === "dollar" ? DOLLAR
        : face === "happy" ? KONA.happy
        : face === "sad" ? KONA.sad
        : face === "sleep" ? KONA.sleep
        : face === "neutral" ? KONA.neutral
        : null;
    },

    press(i, now) {
      if (i === 0) pet.hunger = Math.min(200, pet.hunger + 10);
      else if (i === 1) {
        pet.love = Math.min(100, pet.love + 10);
        pet.energy = Math.max(0, pet.energy - 5);
      } else {
        pet.energy = Math.min(200, pet.energy + 15);
        napUntil = now + NAP_MS;
      }
    },

    draw(screenPx, now) {
      // The shared quad shows the canvas upside down (trimesh writes glTF
      // UVs as 1 - v, and the CanvasTexture flips Y again), so draw it
      // flipped here. Drop this if screen.ts / build_tama.py get fixed.
      const px: Pixels = {
        width: screenPx.width,
        height: screenPx.height,
        set: (x, y, on) => screenPx.set(x, screenPx.height - 1 - y, on),
      };
      // updatePet(): one tick every 5 s.
      if (!lastTick) lastTick = now;
      if (now - lastTick > TICK_MS) {
        lastTick = now;
        pet.hunger = Math.max(0, pet.hunger - 1);
        pet.energy = Math.max(0, pet.energy - 1);
        pet.love = Math.max(0, pet.love - 1);
        if (pet.hunger < 30 || pet.energy < 30 || pet.love < 30) pet.life -= 5;
        else if (pet.hunger > 150 || pet.energy > 150) pet.life -= 5;
        else if (pet.hunger > 70 && pet.energy > 70 && pet.love > 70) pet.life += 5;
        else pet.life += 1;
        pet.life = clamp(pet.life, -100, 100);
      }

      // render(): Kona at ((128 - 32) / 1.3, 10), the stats, the menu.
      const mood =
        pet.hunger < 30 || pet.energy < 30 || pet.love < 30 || pet.life < 20
          ? KONA.sad
          : pet.hunger > 70 && pet.energy > 70 && pet.love > 70 && pet.life > 60
            ? KONA.happy
            : KONA.neutral;
      const image = forced ?? (now < napUntil ? KONA.sleep : mood);
      drawBitmap(px, 73, 10, image, 32, 32);

      const rows: [string, number][] = [
        ["LIF", pet.life],
        ["LOV", pet.love],
        ["HUN", pet.hunger],
        ["ENE", pet.energy],
      ];
      rows.forEach(([label, value], r) => {
        text(px, 0, 14 + r * 10, label);
        text(px, 30, 14 + r * 10, String(value));
      });
      text(px, 0, 56, "[Feed] [Play] [Sleep]");
    },
  };
}
