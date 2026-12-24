/** The tamagotchis the page can show. The first is the default.
 *
 *  `tutorial` is the guided project's own model (tama.glb, Tama.svelte), with
 *  the scroll story's intro animation. Every other entry is a plain model built
 *  from its STEP file by 3D/tamas/build_tama.py (config: 3D/tamas/<id>.json)
 *  and shown by ExtraTama.svelte in the tutorial's place: it rides on the
 *  tutorial's PCB, so it follows the intro, the camera and the interaction.
 *  Adding one = a JSON config + `python 3D/tamas/build_tama.py` + an entry here.
 */
import type { asset } from "$app/paths";
import type { Screen } from "./tamas/screen";

export type TamaEntry = {
  id: string;
  /** Shown in the switcher. */
  name: string;
  /** Whose design it is, linked in the switcher. */
  credit?: { name: string; url: string };
  /** Built model in static/ (omit for the tutorial). */
  model?: Parameters<typeof asset>[0];
  /** The button groups in the model, SW1..SWn (build_tama.py names them
   *  `<id>-sw1`, ...). Clicking one presses it. */
  switches?: string[];
  /** How far a button goes down when pressed, in model units (m). */
  pressDepth?: number;
  /** How much deeper to seat the screws than the CAD has them (model
   *  units, m), where their heads poke out of a curved shell. */
  screwSink?: number;
  /** Extra turn of the model around its up axis (radians), if it faces the
   *  wrong way once placed. */
  yaw?: number;
  /** Size relative to the tutorial's case (1 = same footprint). */
  scale?: number;
  /** Which tutorial node each part role rides on during the intro
   *  (defaults in ExtraTama: top → TopCase, bottom → BottomCase, pcb → PCB,
   *  battery → id226, screen → TamaFace; screws come out of their head side with the top or bottom case,
   *  timed by the tutorial's screws). */
  roles?: Record<string, string>;
  /** Its screen, drawn on the model's `<id>-screen` quad (loaded on demand). */
  screen?: () => Promise<{ createScreen: () => Screen }>;
  /** Pixel colour of that screen. */
  screenColor?: string;
  /** Blender-style toon shading for its plastic, like the tutorial's case
   *  (toon.ts). */
  toon?: { size: number; smooth: number };
};

export const TAMAS: TamaEntry[] = [
  { id: "tutorial", name: "Tama" },
  {
    id: "leebyte",
    name: "LEE-BYTE",
    credit: { name: "Sylvia3366", url: "https://github.com/Sylvia3366/leebyte" },
    model: "tamas/leebyte.glb",
    switches: ["leebyte-sw1", "leebyte-sw2", "leebyte-sw3"],
    pressDepth: 0.0025,
    screen: () => import("./tamas/leebyte-screen"),
    screenColor: "#ffd36b",
    scale: 0.9,
  },
  {
    id: "majigotcha",
    name: "MAJIGOTCHA",
    credit: { name: "cybloxyz", url: "https://github.com/cybloxyz/majigotcha" },
    model: "tamas/majigotcha.glb",
    switches: ["majigotcha-sw1", "majigotcha-sw2", "majigotcha-sw3"],
    pressDepth: 0.002,
    screen: () => import("./tamas/majigotcha-screen"),
    screenColor: "#e8f0ff",
  },
  {
    id: "ringotchi",
    name: "Ringotchi",
    credit: { name: "Almo-ond-tech", url: "https://github.com/Almo-ond-tech/ringotchi" },
    model: "tamas/ringotchi.glb",
    switches: ["ringotchi-sw1", "ringotchi-sw2", "ringotchi-sw3"],
    pressDepth: 0.0012,
    screen: () => import("./tamas/ringotchi-screen"),
    screenColor: "#e6eeff",
  },
  {
    id: "petpad",
    name: "PetPad",
    credit: { name: "Videocraft10", url: "https://github.com/Videocraft10/PetPad" },
    model: "tamas/petpad.glb",
    switches: ["petpad-sw1", "petpad-sw2", "petpad-sw3"],
    pressDepth: 0.001,
    screen: () => import("./tamas/petpad-screen"),
    screenColor: "#ffffff",
  },
  {
    id: "hanagotchi",
    name: "hanagotchi",
    credit: { name: "linalg137", url: "https://github.com/linalg137/hanagotchi" },
    model: "tamas/hanagotchi.glb",
    switches: ["hanagotchi-sw1", "hanagotchi-sw2", "hanagotchi-sw3"],
    pressDepth: 0.0025,
    screen: () => import("./tamas/hanagotchi-screen"),
    screenColor: "#f4f7ff",
  },
  {
    id: "tirthak",
    name: "Tirthak's Tama",
    credit: { name: "Tirthak-bot", url: "https://github.com/Tirthak-bot/Tamagotchi" },
    model: "tamas/tirthak.glb",
    switches: [1, 2, 3, 4, 5, 6].map((n) => `tirthak-sw${n}`),
    pressDepth: 0.0015,
    screen: () => import("./tamas/tirthak-screen"),
    screenColor: "#f2f6ff",
    scale: 0.9,
  },
];
