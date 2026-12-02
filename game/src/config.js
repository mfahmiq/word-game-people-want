// Wordbrew — Letter Alchemy: every number that tunes the game lives here.
// A round is 120 seconds. The player brews words from a cauldron of letter
// tiles; brewed letters are consumed and fresh ones bubble up over time.
// Potion orders ask for word patterns and pay bonus gold when matched.
export const ROUND_SECONDS = 120;
export const CAULDRON_SIZE = 14;
export const REFILL_EVERY_MS = 1400;
export const ORDER_SLOTS = 3;
export const ORDER_PATIENCE_MS = 30000;
export const MIN_WORD_LEN = 3;
export const MAX_WORD_LEN = 7;
export const BEST_KEY = 'wordbrew.best.gold';
export const COMBO_MAX = 5;

// Gold for a brewed word: the letters' values, plus a length bonus, times the
// combo multiplier. An order that the word matches pays its reward on top.
export function lengthBonus(len) {
  if (len >= 7) return 15;
  if (len >= 6) return 10;
  if (len >= 5) return 5;
  return 0;
}

// Rank titles for the end-of-round screen, by gold earned.
export const RANKS = [
  [0, 'Apprentice Stirrer'],
  [80, 'Journeyman Brewer'],
  [160, 'Potion Maker'],
  [260, 'Master of the Cauldron'],
  [400, 'Grand Word Alchemist'],
];

export function rankFor(gold) {
  let title = RANKS[0][1];
  for (const [min, name] of RANKS) if (gold >= min) title = name;
  return title;
}
