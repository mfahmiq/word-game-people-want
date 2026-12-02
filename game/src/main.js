// Wordbrew — Letter Alchemy: boot and the one loop. The game moves between four
// screens: title, play, paused and game over. Input is read every frame, the
// world advances in fixed 1/60 s steps, and the renderer paints what is there.
//
// ?seed=N fixes the cauldron and the orders. ?shot=start|play|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot.
import { BEST_KEY, ROUND_SECONDS } from './config.js';
import { createRandom } from './random.js';
import { createCauldron, cauldronTick, freeTiles } from './letters.js';
import { createOrders, ordersTick } from './orders.js';
import { createBrewing, brew, pickTile, unpickTile } from './brewing.js';
import { ACTION_BACK, ACTION_CONFIRM, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';
import { soundBad, soundBrew, soundBubble, soundOrder, soundPick, soundTick, soundUnpick } from './audio.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;
const STEP = 1 / 60;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const rng = createRandom(seed);
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

function freshState() {
  return {
    gold: 0,
    best: readBest(),
    timeLeftMs: ROUND_SECONDS * 1000,
    stats: { words: 0, orders: 0, longest: '', bestBrew: null, bestCombo: 0 },
    cauldron: createCauldron(rng),
    orders: createOrders(rng),
    brewing: createBrewing(),
  };
}

const game = { screen: SCREEN_TITLE, state: freshState() };

// Test handle: lets a screenshot/playtest script read the cauldron and the
// gold total. It changes nothing about how the game plays.
window.__wordbrew = game;

function startRound() {
  game.state = freshState();
  game.screen = SCREEN_PLAY;
  status.textContent = 'A new round: brew words from the cauldron, fill the potion orders.';
}

function endRound() {
  const { state } = game;
  state.stats.bestCombo = Math.max(state.stats.bestCombo, state.brewing.combo);
  if (state.gold > state.best) {
    state.best = state.gold;
    saveBest(state.best);
  }
  game.screen = SCREEN_OVER;
  status.textContent = `Round over: ${state.gold} gold, ${state.stats.words} words brewed.`;
}

function brewWord(now) {
  const { state } = game;
  const before = state.brewing.tray.length;
  const gold = brew(state.brewing, state.cauldron, state.orders, now);
  if (gold > 0) {
    state.gold += gold;
    state.stats.words += 1;
    const brewed = state.brewing.lastBrew;
    if (brewed && brewed.word.length > state.stats.longest.length) state.stats.longest = brewed.word;
    if (brewed && (!state.stats.bestBrew || brewed.gold > state.stats.bestBrew.gold)) {
      state.stats.bestBrew = { word: brewed.word, gold: brewed.gold };
    }
    if (brewed && brewed.matched > 0) {
      state.stats.orders += brewed.matched;
      soundOrder();
    } else {
      soundBrew();
    }
  } else if (before > 0) {
    soundBad();
  }
}

function pickLetter(letter, now) {
  const { state } = game;
  const tile = freeTiles(state.cauldron).find((t) => t.letter === letter);
  if (!tile) return;
  if (pickTile(state.brewing, tile, now)) soundPick();
  else soundBad();
}

function onKey(action, value) {
  const now = performance.now();
  if (game.screen === SCREEN_TITLE) {
    if (action === ACTION_CONFIRM) startRound();
    return;
  }
  if (game.screen === SCREEN_OVER) {
    if (action === ACTION_CONFIRM) startRound();
    return;
  }
  if (action === ACTION_PAUSE) {
    game.screen = game.screen === SCREEN_PAUSED ? SCREEN_PLAY : SCREEN_PAUSED;
    return;
  }
  if (game.screen !== SCREEN_PLAY) return;
  if (action === 'letter') pickLetter(value, now);
  else if (action === ACTION_CONFIRM) brewWord(now);
  else if (action === ACTION_BACK) {
    const { state } = game;
    const last = state.brewing.tray[state.brewing.tray.length - 1];
    if (last && unpickTile(state.brewing, last)) soundUnpick();
  }
}

function onClick(clientX, clientY) {
  const now = performance.now();
  const { x, y } = renderer.toLogical(clientX, clientY);
  const hit = renderer.hitAt(x, y);
  if (!hit) return;
  if (hit.kind === 'start' || hit.kind === 'again') {
    startRound();
    return;
  }
  if (game.screen !== SCREEN_PLAY) return;
  if (hit.kind === 'brew') {
    brewWord(now);
    return;
  }
  if (hit.kind === 'tile') {
    if (pickTile(game.state.brewing, hit.tile, now)) soundPick();
    else soundBad();
    return;
  }
  if (hit.kind === 'trayTile') {
    if (unpickTile(game.state.brewing, hit.tile)) soundUnpick();
  }
}

function update(dtMs, now) {
  const { state } = game;
  const before = state.cauldron.tiles.length;
  cauldronTick(state.cauldron, dtMs);
  if (state.cauldron.tiles.length > before) soundBubble();
  if (ordersTick(state.orders, dtMs)) {
    state.brewing.combo = 0;
    state.brewing.message = 'A potion order ran out of patience — combo lost.';
    state.brewing.messageKind = 'bad';
    state.brewing.messageAt = now;
  }
  state.timeLeftMs -= dtMs;
  const secondsLeft = Math.ceil(state.timeLeftMs / 1000);
  if (state.timeLeftMs <= 10000 && state.timeLeftMs > 0 && secondsLeft !== update.lastSecond) {
    update.lastSecond = secondsLeft;
    soundTick();
  }
  if (state.timeLeftMs <= 0) {
    state.timeLeftMs = 0;
    endRound();
  }
}

function runShot(name) {
  const now = performance.now();
  stageShot(name, game, now);
  let painted = 0;
  function paint() {
    renderer.draw(game.state, game.screen, performance.now());
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  createInput(canvas, onKey, onClick);
  let last = performance.now();
  let accumulator = 0;
  function frame(now) {
    const elapsed = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    if (game.screen === SCREEN_PLAY) {
      accumulator += elapsed;
      while (accumulator >= STEP) {
        accumulator -= STEP;
        update(STEP * 1000, now);
        if (game.screen !== SCREEN_PLAY) {
          accumulator = 0;
          break;
        }
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(game.state, game.screen, now);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
