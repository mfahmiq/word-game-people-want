// Brewing: the word the player is building in the tray, and what happens when
// they brew it. A valid word pays gold (letters + length bonus, times combo)
// and fills every potion order it matches; an invalid word or a too-short one
// only shakes the tray and breaks the combo — the letters stay put.
import { COMBO_MAX, MAX_WORD_LEN, MIN_WORD_LEN, lengthBonus } from './config.js';
import { isWord, wordScore } from './words.js';
import { LETTER_VALUES, cauldronConsume } from './letters.js';
import { ordersClaim } from './orders.js';

export function createBrewing() {
  return {
    tray: [], // tiles, in the order the player picked them
    combo: 0,
    message: '',
    messageKind: '', // 'good' | 'bad' | 'info'
    messageAt: 0,
    shakeUntil: 0,
    lastBrew: null, // { word, gold, matched } for the end screen
  };
}

export function trayWord(brewing) {
  return brewing.tray.map((t) => t.letter).join('');
}

export function trayValue(brewing) {
  return wordScore(trayWord(brewing), LETTER_VALUES);
}

/** Live feedback while the player builds: is the tray a word yet? */
export function trayStatus(brewing) {
  const word = trayWord(brewing);
  if (word.length === 0) return { state: 'empty', text: 'Pick letters from the cauldron — or just type.' };
  if (word.length < MIN_WORD_LEN) return { state: 'short', text: `"${word.toUpperCase()}" — ${MIN_WORD_LEN - word.length} more letter${MIN_WORD_LEN - word.length > 1 ? 's' : ''} to brew` };
  if (isWord(word)) return { state: 'word', text: `"${word.toUpperCase()}" is a word — brew it!` };
  return { state: 'notword', text: `"${word.toUpperCase()}" is not a word yet` };
}

function say(brewing, text, kind, now) {
  brewing.message = text;
  brewing.messageKind = kind;
  brewing.messageAt = now;
}

export function pickTile(brewing, tile, now) {
  if (brewing.tray.length >= MAX_WORD_LEN) {
    say(brewing, `Words are at most ${MAX_WORD_LEN} letters — brew or clear the tray.`, 'bad', now);
    brewing.shakeUntil = now + 250;
    return false;
  }
  tile.inTray = true;
  brewing.tray.push(tile);
  return true;
}

export function unpickTile(brewing, tile) {
  const at = brewing.tray.indexOf(tile);
  if (at === -1) return false;
  brewing.tray.splice(at, 1);
  tile.inTray = false;
  return true;
}

export function clearTray(brewing) {
  for (const tile of brewing.tray) tile.inTray = false;
  brewing.tray = [];
}

/** Brew the tray's word. Returns the gold earned (0 when nothing brewed). */
export function brew(brewing, cauldron, orders, now) {
  const word = trayWord(brewing);
  if (word.length < MIN_WORD_LEN) {
    say(brewing, `Too short — a brewed word needs at least ${MIN_WORD_LEN} letters.`, 'bad', now);
    brewing.shakeUntil = now + 300;
    brewing.combo = 0;
    return 0;
  }
  if (!isWord(word)) {
    say(brewing, `"${word.toUpperCase()}" is not a word — the letters stay in the tray.`, 'bad', now);
    brewing.shakeUntil = now + 300;
    brewing.combo = 0;
    return 0;
  }
  const value = trayValue(brewing);
  const base = value + lengthBonus(word.length);
  brewing.combo = Math.min(brewing.combo + 1, COMBO_MAX);
  const matched = ordersClaim(orders, word, value);
  const orderGold = matched.reduce((sum, o) => sum + o.reward, 0);
  const gold = base * brewing.combo + orderGold;
  cauldronConsume(cauldron, brewing.tray);
  brewing.tray = [];
  brewing.lastBrew = { word, gold, matched: matched.length };
  if (matched.length > 0) {
    const names = matched.map((o) => o.label.replace('Brew ', '')).join(' + ');
    say(brewing, `BREWED "${word.toUpperCase()}" — ${gold} gold! Matched: ${names}.`, 'good', now);
  } else {
    say(brewing, `BREWED "${word.toUpperCase()}" — ${gold} gold${brewing.combo > 1 ? ` (combo x${brewing.combo})` : ''}.`, 'good', now);
  }
  return gold;
}
