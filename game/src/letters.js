// Letters: their gold values, how often each one bubbles up, and the cauldron
// itself — the rack of tiles the player brews words from. Brewed letters are
// consumed; fresh letters bubble up one at a time until the cauldron is full.
import { CAULDRON_SIZE, REFILL_EVERY_MS } from './config.js';

// Scrabble-style values: rare letters pay more, so a Z-word beats a CAT-word.
export const LETTER_VALUES = {
  a: 1, b: 3, c: 3, d: 2, e: 1, f: 4, g: 2, h: 4, i: 1, j: 8, k: 5, l: 1,
  m: 3, n: 1, o: 1, p: 3, q: 10, r: 1, s: 1, t: 1, u: 1, v: 4, w: 4, x: 8,
  y: 4, z: 10,
};

// How many of each letter sit in the draw bag: common letters bubble up often.
const BAG = [
  ['a', 9], ['b', 2], ['c', 2], ['d', 4], ['e', 12], ['f', 2], ['g', 3],
  ['h', 2], ['i', 9], ['j', 1], ['k', 1], ['l', 4], ['m', 2], ['n', 6],
  ['o', 8], ['p', 2], ['q', 1], ['r', 6], ['s', 4], ['t', 6], ['u', 4],
  ['v', 2], ['w', 2], ['x', 1], ['y', 2], ['z', 1],
];
const DRAW = [];
for (const [letter, count] of BAG) for (let i = 0; i < count; i++) DRAW.push(letter);

export function drawLetter(rng) {
  return rng.pick(DRAW);
}

let nextTileId = 1;

/** A cauldron tile: one letter, its value, and whether it is in the word tray. */
export function makeTile(letter) {
  return { id: nextTileId++, letter, value: LETTER_VALUES[letter] ?? 1, inTray: false };
}

export function createCauldron(rng) {
  const tiles = [];
  for (let i = 0; i < CAULDRON_SIZE; i++) tiles.push(makeTile(drawLetter(rng)));
  return { tiles, rng, refillInMs: REFILL_EVERY_MS };
}

/** Time passes: bubble a fresh letter in whenever the cauldron has room. When
 * the cauldron runs low the bubbles come faster, so a big brew never leaves
 * the player staring at an empty pot for long. */
export function cauldronTick(cauldron, dtMs) {
  const interval = cauldron.tiles.length < 6 ? 600 : REFILL_EVERY_MS;
  cauldron.refillInMs -= dtMs;
  while (cauldron.refillInMs <= 0) {
    cauldron.refillInMs += interval;
    if (cauldron.tiles.length < CAULDRON_SIZE) {
      cauldron.tiles.push(makeTile(drawLetter(cauldron.rng)));
    }
  }
}

/** Take the tiles of a brewed word out of the cauldron for good. */
export function cauldronConsume(cauldron, usedTiles) {
  const used = new Set(usedTiles.map((t) => t.id));
  cauldron.tiles = cauldron.tiles.filter((t) => !used.has(t.id));
}

/** Tiles not in the tray, in cauldron order, for drawing and clicking. */
export function freeTiles(cauldron) {
  return cauldron.tiles.filter((t) => !t.inTray);
}
