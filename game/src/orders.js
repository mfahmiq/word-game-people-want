// Potion orders: the jobs the cauldron is hired to do. Each order asks for a
// word matching a pattern — a length, a starting letter, a rare letter inside,
// a point value, or an ending — and pays bonus gold when a brewed word matches
// it. An order whose patience runs out is replaced and breaks the combo.
import { ORDER_PATIENCE_MS } from './config.js';

const START_LETTERS = ['b', 'c', 'd', 'f', 'g', 'h', 'l', 'm', 'n', 'p', 'r', 's', 't', 'w'];
const RARE_LETTERS = ['j', 'k', 'q', 'v', 'x', 'z'];
const ENDINGS = ['e', 's', 't', 'd', 'n'];

let nextOrderId = 1;

function makeOrder(rng, difficulty) {
  const roll = rng.next();
  let kind;
  let need;
  let label;
  if (roll < 0.3) {
    kind = 'length';
    need = 4 + rng.int(4);
    label = `Brew a ${need}-letter word`;
  } else if (roll < 0.52) {
    kind = 'starts';
    need = rng.pick(START_LETTERS);
    label = `Brew a word starting with ${need.toUpperCase()}`;
  } else if (roll < 0.72) {
    kind = 'contains';
    need = rng.pick(RARE_LETTERS);
    label = `Brew a word with ${need.toUpperCase()} in it`;
  } else if (roll < 0.88) {
    kind = 'value';
    need = 12 + difficulty * 2 + rng.int(8);
    label = `Brew a word worth ${need}+ points`;
  } else {
    kind = 'ends';
    need = rng.pick(ENDINGS);
    label = `Brew a word ending in ${need.toUpperCase()}`;
  }
  const reward = 18 + (kind === 'length' ? need * 4 : 0) + (kind === 'value' ? need : 0)
    + (kind === 'contains' ? 14 : 0) + difficulty * 3;
  return { id: nextOrderId++, kind, need, label, reward, patienceMs: ORDER_PATIENCE_MS, leftMs: ORDER_PATIENCE_MS };
}

/** Does a brewed word satisfy this order? `value` is the word's point value. */
export function orderMatches(order, word, value) {
  const w = word.toLowerCase();
  if (order.kind === 'length') return w.length === order.need;
  if (order.kind === 'starts') return w.startsWith(order.need);
  if (order.kind === 'contains') return w.includes(order.need);
  if (order.kind === 'value') return value >= order.need;
  if (order.kind === 'ends') return w.endsWith(order.need);
  return false;
}

export function createOrders(rng) {
  return { list: [makeOrder(rng, 0), makeOrder(rng, 0), makeOrder(rng, 0)], rng, filled: 0 };
}

/** Time passes: patience drains; an expired order is replaced by a fresh one. */
export function ordersTick(orders, dtMs) {
  let expired = false;
  for (const order of orders.list) {
    order.leftMs -= dtMs;
    if (order.leftMs <= 0) {
      const fresh = makeOrder(orders.rng, orders.filled);
      order.id = fresh.id;
      order.kind = fresh.kind;
      order.need = fresh.need;
      order.label = fresh.label;
      order.reward = fresh.reward;
      order.patienceMs = fresh.patienceMs;
      order.leftMs = fresh.leftMs;
      expired = true;
    }
  }
  return expired;
}

/** The orders a word matches; each matched order pays out and is replaced. The
 * payout snapshots the matched order's label and reward BEFORE the order is
 * replaced, so the gold and the message name the order that was actually filled. */
export function ordersClaim(orders, word, value) {
  const matched = [];
  for (const order of orders.list) {
    if (orderMatches(order, word, value)) {
      matched.push({ label: order.label, reward: order.reward });
      const fresh = makeOrder(orders.rng, orders.filled + matched.length);
      order.id = fresh.id;
      order.kind = fresh.kind;
      order.need = fresh.need;
      order.label = fresh.label;
      order.reward = fresh.reward;
      order.patienceMs = fresh.patienceMs;
      order.leftMs = fresh.leftMs;
    }
  }
  orders.filled += matched.length;
  return matched;
}
