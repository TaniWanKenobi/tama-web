import type { asset } from "$app/paths";

/**
 * The page's text. The scroll stops (frames, where the model sits) are in
 * sections.ts; a step's `id` must match its stop there.
 * Text marked "Filler" and the gallery entries are placeholders.
 */

export const HERO = {
  /** Lines of the heading, in white ... */
  title: ["DESIGN A", "TAMAGOTCHI"],
  /** ... and one more in the accent colour, smaller. */
  titleAccent: "GET FUNDING TO BUILD IT",
  body: "Design the circuit board, case and firmware. Bring your own Tama to life!",
  /** The HQ sponsor, shown above the fold (a Hack Club YSWS rule). */
  sponsor: "Sponsored by Tanishq at Hack Club HQ, built with koeg",
  cta: "See how to build one",
  submit: "Submit",
  /** Faint hint under Tama (wide screens only). */
  hint: "Drag to rotate, click buttons",
};

/** The Google Form the landing page's Submit button opens (new tab).
 *  For now a stand-in until the form exists. Empty: the button shows but
 *  does nothing. */
export const SUBMIT_URL = "https://koeg.dev";

export type Step = { id: string; title: string; body: string };

/** In build order; each one's card shows at its stop (+page.svelte). */
export const STEPS: Step[] = [
  {
    id: "pcb",
    title: "PCB",
    body: "Design the circuit board that holds the screen and the three buttons, then get it made.",
  },
  {
    id: "case",
    title: "Case",
    body: "Model a case that fits around the board and the screen, then 3D print it.",
  },
  {
    id: "firmware",
    title: "Firmware",
    body: "Write the code that draws the faces and reacts to the buttons.",
  },
  {
    id: "funding",
    title: "Get funded",
    body: "Ship your design with a journal of how you made it. Once it's approved, we send you up to $50 for the PCB and parts.",
  },
];

/** This site's source code. */
export const SOURCE_URL = "https://github.com/KOEGlike/tama-web";

export type Build = {
  project: string;
  creator: string;
  age: number;
  country: string;
  /** The project's repository: clicking the card opens it (new tab). */
  repo: string;
  /** A photo in static/ (e.g. "gallery/pocket-pal.jpg": checked, so it
   *  must exist). Without one, the card shows a pixel face. */
  image?: Parameters<typeof asset>[0];
};

/** Placeholders: replace with real builds (the repos point at this site's
 *  own for now). */
export const GALLERY: Build[] = [
  {
    project: "Pocket Pal",
    creator: "Jane Doe",
    age: 16,
    country: "Hungary",
    repo: SOURCE_URL,
  },
  {
    project: "Bitbuddy",
    creator: "John Doe",
    age: 15,
    country: "Canada",
    repo: SOURCE_URL,
  },
  {
    project: "Tama Mk II",
    creator: "Alex Doe",
    age: 17,
    country: "India",
    repo: SOURCE_URL,
  },
  {
    project: "Glowpet",
    creator: "Sam Doe",
    age: 14,
    country: "Brazil",
    repo: SOURCE_URL,
  },
  {
    project: "Pixel Pup",
    creator: "Kim Doe",
    age: 18,
    country: "Japan",
    repo: SOURCE_URL,
  },
  {
    project: "Desk Friend",
    creator: "Lee Doe",
    age: 16,
    country: "Kenya",
    repo: SOURCE_URL,
  },
];

export const FAQ: { question: string; answer: string }[] = [
  {
    question: "Do I need to know electronics?",
    answer:
      "No. The guides walk you through the PCB, the case and the firmware step by step, and you can ask for help in #tamagotchi on the Hack Club Slack.",
  },
  {
    question: "What does it cost?",
    answer:
      "Nothing. The design tools are free, and once your design is approved Hack Club sends you up to $50 for the PCB and parts.",
  },
  {
    question: "Who can take part?",
    answer: "Anyone aged 13 to 18, anywhere in the world.",
  },
  {
    question: "How long does it take?",
    answer:
      "It depends on how far you take it: the guide's author spent 20+ hours polishing the design. Journal as you go, because your journal is how we count your hours.",
  },
];

/** The top bar's links: each covers the stops (sections.ts ids) it is
 *  highlighted for, and jumps to the first. */
export const NAV = [
  { label: "Home", stops: ["home"] },
  { label: "Steps", stops: ["pcb", "case", "firmware", "funding"] },
  { label: "Gallery", stops: ["gallery"] },
  { label: "FAQ", stops: ["faq"] },
];
