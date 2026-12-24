/** MAJIGOTCHA's OLED (1.3", 128x64, white), a small version of what its
 *  firmware does (github.com/cybloxyz/majigotcha): the bear's face shows how
 *  tame it is (not tame → curious → happy, the three 16x16 sprites from the
 *  README), drawn 3x, with the name above. Tameness slowly drops; the buttons
 *  (SW1 top, SW2 left, SW3 right) pat it (+ a heart), play with it (it bounces)
 *  and put it to sleep. */
import { type Pixels, type Screen } from "./screen";

/** 16x16 sprites, one 16-bit row each, MSB left (README's PROGMEM bytes). */
const BODY = [0x0820, 0x07c0, 0x0820, 0x1450, 0x1290, 0x0c60, 0x1390, 0x0c60];
const face = (eyes: number, mouth: number) => [
  0x0000, 0x0000, 0x0c60, 0x1390, 0x1010, eyes, mouth, 0x1010, ...BODY,
];
const FACES = {
  happy: face(0x0aa0, 0x1110),
  curious: face(0x0aa0, 0x1290),
  notTame: face(0x2448, 0x1290),
  sleep: face(0x1010, 0x16d0),
};
type Face = keyof typeof FACES;

const HEART = [0x0, 0x6c, 0xfe, 0xfe, 0x7c, 0x38, 0x10];

/** 5x7 glyphs for the name and the extras (screen.ts's font lacks these). */
const FONT: Record<string, number[]> = {
  M: [17, 27, 21, 21, 17, 17, 17],
  A: [14, 17, 17, 31, 17, 17, 17],
  J: [7, 2, 2, 2, 2, 18, 12],
  I: [14, 4, 4, 4, 4, 4, 14],
  G: [14, 17, 16, 23, 17, 17, 15],
  O: [14, 17, 17, 17, 17, 17, 14],
  T: [31, 4, 4, 4, 4, 4, 4],
  C: [14, 17, 16, 16, 16, 17, 14],
  H: [17, 17, 17, 31, 17, 17, 17],
  Z: [31, 1, 2, 4, 8, 16, 31],
  $: [4, 15, 20, 14, 5, 30, 4],
};

function text(px: Pixels, x: number, y: number, s: string, scale = 1) {
  [...s].forEach((c, n) =>
    FONT[c]?.forEach((row, j) => {
      for (let i = 0; i < 5; i++)
        if (row & (16 >> i)) block(px, x + (n * 6 + i) * scale, y + j * scale, scale);
    }),
  );
}

function block(px: Pixels, x: number, y: number, s: number) {
  for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) px.set(x + i, y + j, 1);
}

function sprite(px: Pixels, x: number, y: number, rows: number[], s: number) {
  rows.forEach((row, j) => {
    for (let i = 0; i < 16; i++) if (row & (0x8000 >> i)) block(px, x + i * s, y + j * s, s);
  });
}

/** Tameness drops one point every this many ms. */
const DECAY_MS = 2000;
const NAME = "MAJIGOTCHA";

export function createScreen(): Screen {
  let tame = 55;
  let forced: Face | "dollar" | null = null;
  let action: { kind: "pat" | "play" | "sleep"; start: number; until: number } | null = null;
  let lastDecay = 0;

  return {
    story(f) {
      forced =
        f === "dollar" ? "dollar"
        : f === "happy" ? "happy"
        : f === "sad" ? "notTame"
        : f === "sleep" ? "sleep"
        : f === "neutral" ? "curious"
        : null;
    },

    press(i, now) {
      const kind = i === 0 ? "pat" : i === 1 ? "play" : "sleep";
      action = { kind, start: now, until: now + (kind === "sleep" ? 3500 : 2500) };
      tame = Math.min(100, tame + (kind === "sleep" ? 5 : 15));
    },

    draw(screenPx, now) {
      // On this model the screen quad's texture shows upside down (checked
      // on the page), so draw flipped to land upright.
      const px: Pixels = {
        width: screenPx.width,
        height: screenPx.height,
        set: (x, y, on) => screenPx.set(x, screenPx.height - 1 - y, on),
      };
      if (now - lastDecay > DECAY_MS) {
        lastDecay = now;
        tame = Math.max(0, tame - 1);
      }
      if (action && now > action.until) action = null;

      text(px, (128 - NAME.length * 6) / 2 + 1, 2, NAME);

      if (forced === "dollar") {
        text(px, 52, 14, "$", 5);
        return;
      }
      const mood: Face =
        forced ?? (action?.kind === "sleep" ? "sleep"
        : action ? "happy"
        : tame < 30 ? "notTame"
        : tame < 60 ? "curious"
        : "happy");
      const t = now - (action?.start ?? 0);
      const bounce =
        action?.kind === "play" ? -Math.round(Math.abs(Math.sin(t / 160)) * 6)
        : Math.floor(now / 600) % 2;
      sprite(px, 40, 10 + bounce, FACES[mood], 3);

      if (!forced && action?.kind === "pat") {
        const y = 16 - Math.floor(t / 150) % 6;
        HEART.forEach((row, j) => {
          for (let k = 0; k < 8; k++) if (row & (0x80 >> k)) px.set(96 + k, y + j, 1);
        });
      }
      if (mood === "sleep") text(px, 94, 14 - (Math.floor(now / 500) % 3) * 2, "Z");

      // Tame meter along the bottom.
      for (let x = 4; x < 124; x++) px.set(x, 62, x - 4 < tame * 1.2 ? 1 : 0);
    },
  };
}
