/** LEE-BYTE's OLED (128x64), drawn with the sprites from its firmware
 *  (leebyte-sprites.ts, github.com/Sylvia3366/leebyte). A small version of
 *  what the firmware does: the bunny's mood face, hunger / happiness / energy
 *  bars that slowly drop, and the three buttons (top to bottom) feed him,
 *  play with him (hula hoop or jump rope) and put him to sleep. Now and then
 *  he wanders (the walk animations). */
import { SPRITES } from "./leebyte-sprites";
import { drawBitmap, drawText, type Screen } from "./screen";

const sprite = (name: string) =>
  Uint8Array.from(atob(SPRITES[name]), (c) => c.charCodeAt(0));
const frames = (...names: string[]) => names.map(sprite);

const MOODS = {
  happy: sprite("petHappy"),
  neutral: sprite("petNeutral"),
  sad: sprite("petSad"),
  hungry: sprite("petHungry"),
  tired: sprite("petTired"),
  sleep: sprite("petSleep"),
};
const ANIMS = {
  eat: frames("petEatF1", "petEatF2", "petEatF3"),
  hula: frames("hulahoopF1", "hulahoopF2"),
  rope: frames("jumpropeF1", "jumpropeF2"),
  lift: frames("dumbbellF1", "dumbbellF2", "dumbbellF3"),
  left: frames("walkLeftF1", "walkLeftF2"),
  right: frames("walkRightF1", "walkRightF2"),
  towards: frames("walkTowardsF1", "walkTowardsF2"),
  away: frames("walkAwayF1", "walkAwayF2"),
  sleep: [MOODS.sleep],
};
type Anim = keyof typeof ANIMS;

/** Frame time (ms), like the firmware's animInterval. */
const FRAME_MS = 400;
/** Stats drop by one point every this many ms. */
const DECAY_MS = 2500;

/** A 32x32 dollar sign for the scroll story's funding stop (LEE-BYTE's
 *  firmware has none), in the same 1-bit format as the sprites. */
const DOLLAR = (() => {
  const rows = [
    "................................",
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
  const stats = { hunger: 70, happiness: 70, energy: 70 };
  let forced: Uint8Array | null = null;
  let action: { anim: Anim; until: number; start: number } | null = null;
  let lastDecay = 0;
  let nextWander = 4000;

  const clamp = (v: number) => Math.max(0, Math.min(100, v));
  function start(anim: Anim, ms: number, now: number) {
    action = { anim, start: now, until: now + ms };
  }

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

    press(i, now) {
      if (i === 0) {
        start("eat", FRAME_MS * 6, now);
        stats.hunger = clamp(stats.hunger + 20);
      } else if (i === 1) {
        start(Math.random() < 0.5 ? "hula" : "rope", FRAME_MS * 8, now);
        stats.happiness = clamp(stats.happiness + 15);
        stats.energy = clamp(stats.energy - 5);
      } else {
        start("sleep", 3500, now);
        stats.energy = clamp(stats.energy + 25);
      }
    },

    draw(px, now) {
      if (now - lastDecay > DECAY_MS) {
        lastDecay = now;
        stats.hunger = clamp(stats.hunger - 1);
        stats.happiness = clamp(stats.happiness - 1);
        stats.energy = clamp(stats.energy - 1);
      }
      if (action && now > action.until) action = null;
      if (!action && now > nextWander) {
        const walks: Anim[] = ["left", "right", "towards", "away", "lift"];
        start(walks[Math.floor(Math.random() * walks.length)], 2400, now);
        nextWander = now + 6000 + Math.random() * 6000;
      }

      // The bunny on the right.
      let image: Uint8Array;
      if (forced) {
        image = forced;
      } else if (action) {
        const f = ANIMS[action.anim];
        image = f[Math.floor((now - action.start) / FRAME_MS) % f.length];
      } else {
        const { hunger, happiness, energy } = stats;
        image =
          happiness < 25 ? MOODS.sad
          : hunger < 25 ? MOODS.hungry
          : energy < 25 ? MOODS.tired
          : hunger > 60 && happiness > 60 && energy > 60 ? MOODS.happy
          : MOODS.neutral;
      }
      drawBitmap(px, 88, 18, image, 32, 32);

      // Stats on the left, as in the firmware: label + bar.
      const rows: [string, number][] = [
        ["HUN", stats.hunger],
        ["HAP", stats.happiness],
        ["ENG", stats.energy],
      ];
      rows.forEach(([label, value], r) => {
        const y = 12 + r * 16;
        drawText(px, 2, y, label);
        const x = 24, w = 52, h = 6;
        for (let i = 0; i < w; i++) {
          px.set(x + i, y, 1);
          px.set(x + i, y + h - 1, 1);
        }
        for (let j = 0; j < h; j++) {
          px.set(x, y + j, 1);
          px.set(x + w - 1, y + j, 1);
        }
        const fill = Math.round((value / 100) * w);
        for (let i = 0; i < fill; i++)
          for (let j = 0; j < h; j++) px.set(x + i, y + j, 1);
      });
    },
  };
}
