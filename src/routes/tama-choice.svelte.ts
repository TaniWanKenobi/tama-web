import { TAMAS } from "./tamas";

const KEY = "tama-choice";

/** Which tamagotchi is shown (an id from TAMAS). Shared by the page's
 *  switcher and the 3D scene; remembered between visits. */
export const tamaChoice = $state({
  id:
    (typeof localStorage !== "undefined" &&
      TAMAS.find((t) => t.id === localStorage.getItem(KEY))?.id) ||
    TAMAS[0].id,
});

export function chooseTama(id: string) {
  tamaChoice.id = id;
  try {
    localStorage.setItem(KEY, id);
  } catch {}
}
