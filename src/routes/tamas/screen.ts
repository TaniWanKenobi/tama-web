/** A tamagotchi's monochrome screen, drawn into a canvas that ExtraTama puts
 *  on the model's `<id>-screen` quad (made by build_tama.py). Each tamagotchi
 *  with a screen has a module that returns a `Screen` (tamas.ts `screen`). */
import { CanvasTexture, LinearFilter, SRGBColorSpace } from "three";

export type Pixels = {
  width: number;
  height: number;
  set(x: number, y: number, on: 0 | 1): void;
};

export type Screen = {
  /** Draw the frame at time `now` (ms) into the cleared pixels. */
  draw(px: Pixels, now: number): void;
  /** Button i (0 = SW1) was pressed. */
  press(i: number, now: number): void;
  /** The scroll story forces a face ("happy", "neutral", "sad", "sleep",
   *  "dollar"), or null to go back to the screen's own life. */
  story?(face: string | null): void;
};

/** Adafruit GFX drawBitmap: rows top to bottom, 8 pixels a byte, MSB left. */
export function drawBitmap(
  px: Pixels, x: number, y: number, data: Uint8Array, w: number, h: number,
) {
  const stride = Math.ceil(w / 8);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++)
      if (data[j * stride + (i >> 3)] & (0x80 >> (i & 7))) px.set(x + i, y + j, 1);
}

/** 5x7 glyphs (the GFX classic font's shapes), rows top to bottom, 5 bits. */
const FONT: Record<string, number[]> = {
  A: [14, 17, 17, 31, 17, 17, 17],
  E: [31, 16, 16, 30, 16, 16, 31],
  G: [14, 17, 16, 23, 17, 17, 15],
  H: [17, 17, 17, 31, 17, 17, 17],
  N: [17, 17, 25, 21, 19, 17, 17],
  P: [30, 17, 17, 30, 16, 16, 16],
  U: [17, 17, 17, 17, 17, 17, 14],
};
/** Text size 1: 6 px a character (5 + a gap). Unknown characters are blank. */
export function drawText(px: Pixels, x: number, y: number, text: string) {
  [...text].forEach((c, n) =>
    FONT[c]?.forEach((row, j) => {
      for (let i = 0; i < 5; i++)
        if (row & (16 >> i)) px.set(x + n * 6 + i, y + j, 1);
    }),
  );
}

/** Upscale per pixel, so the gaps between the OLED's pixels show. */
const SCALE = 4;

/** Runs a Screen into a CanvasTexture; call `update(now)` every frame. */
export function screenTexture(screen: Screen, color = "#ffd36b", w = 128, h = 64) {
  const buffer = new Uint8Array(w * h);
  const px: Pixels = {
    width: w,
    height: h,
    set(x, y, on) {
      if (x >= 0 && y >= 0 && x < w && y < h) buffer[y * w + x] = on;
    },
  };
  const canvas = document.createElement("canvas");
  canvas.width = w * SCALE;
  canvas.height = h * SCALE;
  const ctx = canvas.getContext("2d")!;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.generateMipmaps = false;
  texture.anisotropy = 4;
  // The screen quads come from glTF, whose UVs start at the top left (v
  // down), so the canvas must not be flipped the three.js way.
  texture.flipY = false;

  let last = "";
  return {
    texture,
    screen,
    update(now: number) {
      buffer.fill(0);
      screen.draw(px, now);
      const key = buffer.join("");
      if (key === last) return; // unchanged: skip the upload
      last = key;
      ctx.fillStyle = "#050607";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = color;
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++)
          if (buffer[y * w + x])
            ctx.fillRect(x * SCALE, y * SCALE, SCALE - 1, SCALE - 1);
      texture.needsUpdate = true;
    },
  };
}
