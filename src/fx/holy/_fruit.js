import { READY, fit } from "../../core/index.js";
import { track } from "../_chapter.js";
import { restore } from "../_seal.js";

const hands = { ...READY, fx: 7, fy: -24, bx: 9, by: -24, lean: 2 };
const lifted = { ...hands, fy: -31, by: -29, lean: -1, crouch: 1 };
export const fruitAct = { poses: track([[-5, READY], [0, hands], [6, lifted], [13, lifted], [23, READY]]) };

export function fruit(p, f, o, back) {
  restore(p, fit(o.palette, 7), 0, f, o.seed, back);
}
