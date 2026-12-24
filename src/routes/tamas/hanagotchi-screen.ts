/** hanagotchi's OLED (128x64): the flower animation from its firmware
 *  (hanagotchi-sprites.ts, github.com/linalg137/hanagotchi) swaying two
 *  frames, with "HANA" and "GOTCHI" on either side. A button press puts a
 *  heart next to the flower for a moment (SW1 left, SW2 under, SW3 right). */
import { FLOWER } from "./hanagotchi-sprites";
import { drawBitmap, type Pixels, type Screen } from "./screen";

const sprite = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
const FRAMES = FLOWER.map(sprite);
/** Frame time (ms), like the firmware's sleep(0.3). */
const FRAME_MS = 300;
/** How long a press shows its heart (ms). */
const HEART_MS = 1500;

/** 5x7 glyphs for the letters used here (screen.ts's font has only a few). */
const FONT: Record<string, number[]> = {
  A: [14, 17, 17, 31, 17, 17, 17],
  C: [14, 17, 16, 16, 16, 17, 14],
  G: [14, 17, 16, 23, 17, 17, 15],
  H: [17, 17, 17, 31, 17, 17, 17],
  I: [14, 4, 4, 4, 4, 4, 14],
  N: [17, 17, 25, 21, 19, 17, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  T: [31, 4, 4, 4, 4, 4, 4],
  $: [4, 15, 20, 14, 5, 30, 4],
};
function text(px: Pixels, x: number, y: number, s: string, size = 1) {
  [...s].forEach((c, n) =>
    FONT[c]?.forEach((row, j) => {
      for (let i = 0; i < 5; i++)
        if (row & (16 >> i))
          for (let a = 0; a < size; a++)
            for (let b = 0; b < size; b++)
              px.set(x + (n * 6 + i) * size + a, y + j * size + b, 1);
    }),
  );
}

/** A 7x6 heart. */
const HEART = [0b0110110, 0b1111111, 0b1111111, 0b0111110, 0b0011100, 0b0001000];
function heart(px: Pixels, x: number, y: number) {
  HEART.forEach((row, j) => {
    for (let i = 0; i < 7; i++) if (row & (64 >> i)) px.set(x + i, y + j, 1);
  });
}

export function createScreen(): Screen {
  let forced: string | null = null;
  let press: { i: number; at: number } | null = null;

  return {
    story(face) {
      forced = face;
    },
    press(i, now) {
      press = { i, at: now };
    },
    draw(out, now) {
      // This model's screen quad shows the canvas upside down: draw flipped.
      const px: Pixels = { ...out, set: (x, y, on) => out.set(x, out.height - 1 - y, on) };
      if (forced === "dollar") {
        text(px, 49, 18, "$", 4);
        return;
      }
      // Sleeping: the flower holds still; sad: it stops on the drooping frame.
      const frame =
        forced === "sleep" || forced === "sad" ? FRAMES[1]
        : FRAMES[Math.floor(now / FRAME_MS) % FRAMES.length];
      drawBitmap(px, 0, 0, frame, 128, 64);
      text(px, 10, 28, "HANA");
      text(px, 86, 28, "GOTCHI");
      if (press && now - press.at < HEART_MS) {
        const spots: [number, number][] = [[40, 14], [60, 2], [86, 14]];
        const [x, y] = spots[Math.min(press.i, 2)];
        heart(px, x, y - Math.floor((now - press.at) / 150));
      } else if (forced === "happy") heart(px, 86, 14);
    },
  };
}
