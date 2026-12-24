/** Tirthak's Tama's OLED (128x64, white), after its firmware
 *  (github.com/Tirthak-bot/Tamagotchi, Firmware/Tamagotchi_Firmware.ino):
 *  the pet's 16x16 face at the top, hunger / happiness / energy bars that
 *  slowly drop, and the "[Feed] [Play] [Sleep]" menu. Its six buttons
 *  (SW1..SW6 = up, left, down, right, top, bottom) feed, play or sleep as in
 *  the firmware. The faces are the firmware's own bitmaps. */
import type { Pixels, Screen } from "./screen";

/** u8g2 drawXBMP format: rows top to bottom, 8 pixels a byte, LSB left. */
const FACES = {
  happy: [
    0x00, 0x00, 0x1f, 0xf8, 0x20, 0x04, 0x40, 0x02, 0x4c, 0x32, 0x4c, 0x32, 0x40, 0x02, 0x40, 0x02,
    0x44, 0x22, 0x43, 0xc2, 0x40, 0x02, 0x20, 0x04, 0x1f, 0xf8, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
  ],
  sad: [
    0x00, 0x00, 0x1f, 0xf8, 0x20, 0x04, 0x40, 0x02, 0x4c, 0x32, 0x4c, 0x32, 0x40, 0x02, 0x40, 0x02,
    0x40, 0x02, 0x43, 0xc2, 0x44, 0x22, 0x20, 0x04, 0x1f, 0xf8, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
  ],
  neutral: [
    0x00, 0x00, 0x1f, 0xf8, 0x20, 0x04, 0x40, 0x02, 0x4c, 0x32, 0x4c, 0x32, 0x40, 0x02, 0x40, 0x02,
    0x47, 0xe2, 0x40, 0x02, 0x40, 0x02, 0x20, 0x04, 0x1f, 0xf8, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
  ],
  sleep: [
    0x00, 0x00, 0x1f, 0xf8, 0x20, 0x04, 0x40, 0x02, 0x4f, 0x72, 0x40, 0x02, 0x40, 0x02, 0x40, 0x02,
    0x43, 0xc2, 0x40, 0x02, 0x40, 0x02, 0x20, 0x04, 0x1f, 0xf8, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
  ],
};
type Face = keyof typeof FACES;

function drawXbm(px: Pixels, x: number, y: number, data: number[], w: number, h: number, scale = 1) {
  const stride = Math.ceil(w / 8);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++)
      if (data[j * stride + (i >> 3)] & (1 << (i & 7)))
        for (let a = 0; a < scale; a++)
          for (let b = 0; b < scale; b++) px.set(x + i * scale + a, y + j * scale + b, 1);
}

/** 5x7 glyphs for the firmware's labels, rows top to bottom, 5 bits. */
const FONT: Record<string, number[]> = {
  A: [14, 17, 17, 31, 17, 17, 17],
  D: [30, 17, 17, 17, 17, 17, 30],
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
  "[": [14, 8, 8, 8, 8, 8, 14],
  "]": [14, 2, 2, 2, 2, 2, 14],
};
function text(px: Pixels, x: number, y: number, s: string) {
  [...s].forEach((c, n) =>
    FONT[c]?.forEach((row, j) => {
      for (let i = 0; i < 5; i++) if (row & (16 >> i)) px.set(x + n * 6 + i, y + j, 1);
    }),
  );
}

/** A 16x16 dollar sign for the scroll story's funding stop (the firmware
 *  has none), drawn large. */
const DOLLAR = (() => {
  const rows = [
    "................",
    ".......##.......",
    "....########....",
    "...##..##..##...",
    "...##..##.......",
    "...##..##.......",
    "....######......",
    ".......#####....",
    ".......##..##...",
    ".......##..##...",
    "...##..##..##...",
    "....########....",
    ".......##.......",
    "................",
    "................",
    "................",
  ];
  const data = new Array(32).fill(0);
  rows.forEach((row, j) =>
    [...row].forEach((c, i) => {
      if (c === "#") data[j * 2 + (i >> 3)] |= 1 << (i & 7);
    }),
  );
  return data;
})();

/** Stats drop by one point every this many ms (the firmware: 5 s). */
const DECAY_MS = 3000;
/** How long a pressed menu item stays underlined (ms). */
const FLASH_MS = 600;
/** What each button does, SW1..SW6 (the firmware's checkButtons). */
const ACTIONS = ["play", "feed", "feed", "sleep", "play", "sleep"] as const;
const MENU = { feed: [0, 6], play: [7, 13], sleep: [14, 21] } as const; // chars

export function createScreen(): Screen {
  const pet = { hunger: 80, happiness: 80, energy: 80 };
  let forced: string | null = null;
  let lastDecay = 0;
  let flash: { item: keyof typeof MENU; until: number } | null = null;
  const clamp = (v: number) => Math.max(0, Math.min(100, v));

  return {
    story(face) {
      forced = face;
    },

    press(i, now) {
      const action = ACTIONS[i];
      if (!action) return;
      if (action === "feed") pet.hunger = clamp(pet.hunger + 10);
      else if (action === "play") {
        pet.happiness = clamp(pet.happiness + 10);
        pet.energy = clamp(pet.energy - 5);
      } else pet.energy = clamp(pet.energy + 15);
      flash = { item: action, until: now + FLASH_MS };
    },

    draw(px, now) {
      if (now - lastDecay > DECAY_MS) {
        lastDecay = now;
        pet.hunger = clamp(pet.hunger - 1);
        pet.happiness = clamp(pet.happiness - 1);
        pet.energy = clamp(pet.energy - 1);
      }
      if (forced === "dollar") {
        drawXbm(px, 40, 4, DOLLAR, 16, 16, 3);
        return;
      }

      const { hunger, happiness, energy } = pet;
      const face: Face =
        forced && forced in FACES ? (forced as Face)
        : energy < 30 || hunger < 30 || happiness < 30 ? "sad"
        : hunger > 50 && happiness > 50 && energy > 50 ? "happy"
        : "neutral";
      drawXbm(px, 56, 2, FACES[face], 16, 16);

      // Label + bar per stat, as the firmware lays them out (its bars run
      // 100 px from x = 30, past the edge; these end at it).
      const rows: [string, number][] = [["HUN", hunger], ["HAP", happiness], ["ENG", energy]];
      rows.forEach(([label, value], r) => {
        const y = 20 + r * 12;
        text(px, 0, y - 2, label);
        const x = 30, w = 97, h = 6;
        for (let i = 0; i < w; i++) {
          px.set(x + i, y, 1);
          px.set(x + i, y + h - 1, 1);
        }
        for (let j = 0; j < h; j++) {
          px.set(x, y + j, 1);
          px.set(x + w - 1, y + j, 1);
        }
        const fill = Math.round((value / 100) * w);
        for (let i = 0; i < fill; i++) for (let j = 0; j < h; j++) px.set(x + i, y + j, 1);
      });

      text(px, 1, 55, "[FEED] [PLAY] [SLEEP]");
      if (flash && now > flash.until) flash = null;
      if (flash) {
        const [a, b] = MENU[flash.item];
        for (let i = 1 + a * 6; i < b * 6; i++) px.set(i, 63, 1);
      }
    },
  };
}
