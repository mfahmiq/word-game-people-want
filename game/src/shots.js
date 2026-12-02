// Shots: deterministic scenes for the screenshots, staged from the game's own
// state (the same code path the player sees). ?shot=start shows the title and
// how-to-play; ?shot=play a round in progress with a word in the tray and live
// feedback; ?shot=end the end-of-round screen. The scene is painted twice and
// window.__shotReady is set, so a screenshot tool knows when it is stable.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { makeTile } from './letters.js';

/** The cauldron letters for the play shot: CHARM sits in the tray, the rest wait. */
const PLAY_LETTERS = ['c', 'h', 'a', 'r', 'm', 'p', 'l', 'a', 'n', 't', 'b', 'r', 'e', 'w'];

export function stageShot(name, game, now) {
  const { state } = game;
  if (name === 'start') {
    state.best = 86;
    game.screen = SCREEN_TITLE;
    return;
  }
  if (name === 'play') {
    state.gold = 86;
    state.timeLeftMs = 47000;
    state.stats = { words: 4, orders: 2, longest: 'plant', bestBrew: { word: 'plant', gold: 24 }, bestCombo: 2 };
    state.brewing.combo = 2;
    state.cauldron.tiles = PLAY_LETTERS.map((letter) => makeTile(letter));
    state.cauldron.tiles[0].inTray = true;
    state.cauldron.tiles[1].inTray = true;
    state.cauldron.tiles[2].inTray = true;
    state.cauldron.tiles[3].inTray = true;
    state.cauldron.tiles[4].inTray = true;
    state.brewing.tray = state.cauldron.tiles.slice(0, 5);
    state.brewing.message = 'BREWED "PLANT" — 24 gold! Matched: a 5-letter word.';
    state.brewing.messageKind = 'good';
    state.brewing.messageAt = now;
    state.orders.filled = 2;
    state.orders.list[0].leftMs = 9000;
    state.orders.list[1].leftMs = 18000;
    state.orders.list[2].leftMs = 26000;
    game.screen = SCREEN_PLAY;
    return;
  }
  if (name === 'end') {
    state.gold = 214;
    state.best = 214;
    state.stats = { words: 9, orders: 5, longest: 'charm', bestBrew: { word: 'charm', gold: 41 }, bestCombo: 4 };
    game.screen = SCREEN_OVER;
    return;
  }
  game.screen = SCREEN_TITLE;
}
