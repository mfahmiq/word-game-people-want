// Render: every pixel the player sees, drawn on one canvas. The game runs at
// a fixed logical size of 1280x720 and letterboxes into the window, so the
// layout — and the screenshots — are the same on every desktop. The renderer
// also owns the hit areas: after each draw, `renderer.hits` names the rect of
// every clickable thing on screen (tiles, tray, buttons) for the input layer.
import { ROUND_SECONDS, lengthBonus, rankFor } from './config.js';
import { trayStatus, trayValue, trayWord } from './brewing.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const W = 1280;
const H = 720;
const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "'Trebuchet MS', Verdana, sans-serif";

function rect(x, y, w, h) { return { x, y, w, h }; }
function inside(r, x, y) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const renderer = { hits: { tiles: [], tray: [], brew: null, start: null, again: null, help: null }, toLogical };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(canvas.clientWidth * dpr);
    canvas.height = Math.floor(canvas.clientHeight * dpr);
  }

  function toLogical(clientX, clientY) {
    const rectBox = canvas.getBoundingClientRect();
    const scale = Math.min(rectBox.width / W, rectBox.height / H);
    const ox = (rectBox.width - W * scale) / 2;
    const oy = (rectBox.height - H * scale) / 2;
    return { x: (clientX - rectBox.left - ox) / scale, y: (clientY - rectBox.top - oy) / scale };
  }

  function frame() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rectBox = canvas.getBoundingClientRect();
    const scale = Math.min(rectBox.width / W, rectBox.height / H) * dpr;
    const ox = (rectBox.width * dpr - W * scale) / 2;
    const oy = (rectBox.height * dpr - H * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
  }

  function background(now) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1c0f38');
    g.addColorStop(0.6, '#241448');
    g.addColorStop(1, '#160a2a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // Slow drifting bubbles, for the cauldron mood; they never affect play.
    ctx.fillStyle = 'rgba(180, 140, 255, 0.10)';
    for (let i = 0; i < 14; i++) {
      const bx = (i * 173 + 60) % W;
      const by = (H - ((now / 40 + i * 97) % (H + 80))) + 40;
      ctx.beginPath();
      ctx.arc(bx, by, 5 + (i % 4) * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function text(str, x, y, size, color, font = SANS, align = 'center', weight = '') {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px ${font}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  function button(r, label, sub, enabled = true) {
    ctx.fillStyle = enabled ? '#f5c542' : '#6b5a2e';
    roundRect(ctx, r.x, r.y, r.w, r.h, 14);
    ctx.fill();
    ctx.strokeStyle = '#fff2c0';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(label, r.x + r.w / 2, r.y + r.h / 2 - (sub ? 10 : 0), 26, '#241448', SANS, 'center', 'bold');
    if (sub) text(sub, r.x + r.w / 2, r.y + r.h / 2 + 16, 14, '#5a4310', SANS);
  }

  function drawTile(r, tile, state) {
    // state: 'free' | 'tray' | 'ghost' (already picked, shown dimmed in place)
    if (state === 'ghost') {
      ctx.fillStyle = 'rgba(247, 234, 208, 0.10)';
      roundRect(ctx, r.x, r.y, r.w, r.h, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(247, 234, 208, 0.25)';
      ctx.lineWidth = 2;
      ctx.stroke();
      return;
    }
    const grad = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    grad.addColorStop(0, '#fdf6e0');
    grad.addColorStop(1, '#f0dcb0');
    ctx.fillStyle = grad;
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.strokeStyle = state === 'tray' ? '#58d68d' : '#b89b5e';
    ctx.lineWidth = state === 'tray' ? 3 : 2;
    ctx.stroke();
    text(tile.letter.toUpperCase(), r.x + r.w / 2, r.y + r.h / 2 - 8, 40, '#241448', SERIF, 'center', 'bold');
    text(String(tile.value), r.x + r.w - 14, r.y + r.h - 14, 15, '#8a6d1f', SANS, 'center', 'bold');
  }

  function drawTitle(state, now) {
    background(now);
    text('WORDBREW', W / 2, 92, 84, '#f5c542', SERIF, 'center', 'bold');
    text('Letter Alchemy — brew words, fill potions, get rich', W / 2, 152, 24, '#e8d9ff', SANS);
    // The twist, in one line the judge can read at a glance.
    text('THE TWIST: letters are a resource. Brew a word and its letters are GONE —', W / 2, 196, 19, '#ffd98a', SANS);
    text('fresh ones bubble up slowly, so every word spends the letters the next word needs.', W / 2, 220, 19, '#ffd98a', SANS);

    // Rules panel.
    const panel = rect(150, 248, 980, 218);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.30)';
    roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 16);
    ctx.fill();
    ctx.strokeStyle = '#6b4fae';
    ctx.lineWidth = 2;
    ctx.stroke();
    text('HOW TO PLAY', W / 2, 276, 22, '#f5c542', SANS, 'center', 'bold');
    const rules = [
      '1.  Click cauldron letters — or just type — to build a word of 3–7 letters.',
      '2.  Press ENTER (or BREW) to brew it. A real word pays gold: letter values + a length bonus.',
      '3.  A brewed word that matches a potion order fills it for BONUS gold. Orders run out of patience!',
      '4.  Brewed letters vanish from the cauldron; new ones bubble up. Chain brews to raise your combo (up to x5).',
      '5.  You have 120 seconds. Most gold wins the rank of Grand Word Alchemist.',
    ];
    rules.forEach((line, i) => text(line, W / 2, 306 + i * 30, 18, '#f2eaff', SANS));
    text('CONTROLS:  mouse click tiles  ·  keyboard type letters  ·  ENTER brew  ·  BACKSPACE take back  ·  ESC pause', W / 2, 496, 17, '#c9b8f0', SANS);
    if (state.best > 0) text(`Best gold so far: ${state.best}`, W / 2, 528, 18, '#58d68d', SANS, 'center', 'bold');
    const start = rect(W / 2 - 170, 556, 340, 62);
    button(start, 'START BREWING', 'or press ENTER');
    renderer.hits.start = start;
    renderer.hits.tiles = [];
    renderer.hits.tray = [];
    renderer.hits.brew = null;
    renderer.hits.again = null;
  }


  function drawPlay(state, now) {
    background(now);
    const { brewing, cauldron, orders } = state;
    // Top bar: gold, time, combo, orders filled.
    const timeLeft = Math.max(0, state.timeLeftMs) / 1000;
    text(`GOLD  ${state.gold}`, 130, 34, 30, '#f5c542', SANS, 'left', 'bold');
    const barX = 420, barW = 440;
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    roundRect(ctx, barX, 18, barW, 30, 15);
    ctx.fill();
    const frac = timeLeft / ROUND_SECONDS;
    ctx.fillStyle = frac > 0.33 ? '#58d68d' : '#ff6b6b';
    roundRect(ctx, barX + 3, 21, Math.max(0, (barW - 6) * frac), 24, 12);
    ctx.fill();
    text(`${Math.ceil(timeLeft)}s`, barX + barW / 2, 33, 18, '#ffffff', SANS, 'center', 'bold');
    text(`COMBO x${Math.max(1, brewing.combo)}`, 900, 34, 22, brewing.combo >= 3 ? '#ffd98a' : '#c9b8f0', SANS, 'left', 'bold');
    text(`ORDERS ${orders.filled}`, 1150, 34, 22, '#e8d9ff', SANS, 'left', 'bold');

    // Potion orders: three cards with a patience bar each.
    const cardW = 392, cardH = 92, gap = 20;
    const x0 = (W - (cardW * 3 + gap * 2)) / 2;
    orders.list.forEach((order, i) => {
      const x = x0 + i * (cardW + gap);
      const y = 66;
      ctx.fillStyle = '#33205e';
      roundRect(ctx, x, y, cardW, cardH, 14);
      ctx.fill();
      ctx.strokeStyle = '#8a6fd0';
      ctx.lineWidth = 2;
      ctx.stroke();
      text('POTION ORDER', x + 16, y + 20, 13, '#b9a3e8', SANS, 'left', 'bold');
      text(`${order.reward} gold`, x + cardW - 16, y + 20, 15, '#f5c542', SANS, 'right', 'bold');
      text(order.label, x + 16, y + 50, 20, '#ffffff', SANS, 'left', 'bold');
      const pfrac = Math.max(0, order.leftMs / order.patienceMs);
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      roundRect(ctx, x + 16, y + 70, cardW - 32, 10, 5);
      ctx.fill();
      ctx.fillStyle = pfrac > 0.33 ? '#58d68d' : '#ff6b6b';
      roundRect(ctx, x + 16, y + 70, Math.max(0, (cardW - 32) * pfrac), 10, 5);
      ctx.fill();
    });

    // The cauldron: two rows of seven tiles. Picked tiles stay as ghosts.
    text('THE CAULDRON — brewed letters vanish, fresh ones bubble up', W / 2, 184, 17, '#c9b8f0', SANS);
    const tile = 82, tgap = 12;
    const rowW = tile * 7 + tgap * 6;
    const tx0 = (W - rowW) / 2;
    renderer.hits.tiles = [];
    cauldron.tiles.forEach((t, i) => {
      const col = i % 7;
      const row = Math.floor(i / 7);
      const r = rect(tx0 + col * (tile + tgap), 200 + row * (tile + tgap), tile, tile);
      drawTile(r, t, t.inTray ? 'ghost' : 'free');
      if (!t.inTray) renderer.hits.tiles.push({ tile: t, rect: r });
    });

    // The word tray: tiles the player picked, plus the live verdict.
    const status = trayStatus(brewing);
    const shake = now < brewing.shakeUntil ? Math.sin(now / 18) * 5 : 0;
    text('YOUR WORD', W / 2, 414, 16, '#c9b8f0', SANS, 'center', 'bold');
    const trayTile = 62;
    const trayW = Math.max(trayTile, brewing.tray.length * (trayTile + 8));
    const trayX0 = (W - trayW) / 2;
    renderer.hits.tray = [];
    if (brewing.tray.length === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      roundRect(ctx, W / 2 - 200, 428, 400, trayTile, 12);
      ctx.fill();
      text('pick letters…', W / 2, 459, 18, '#8f7cc0', SANS);
    } else {
      brewing.tray.forEach((t, i) => {
        const r = rect(trayX0 + i * (trayTile + 8) + shake, 428, trayTile, trayTile);
        drawTile(r, t, 'tray');
        renderer.hits.tray.push({ tile: t, rect: r });
      });
    }
    const statusColor = status.state === 'word' ? '#58d68d' : status.state === 'notword' || status.state === 'short' ? '#ffb3b3' : '#c9b8f0';
    text(status.text, W / 2, 516, 19, statusColor, SANS);
    if (brewing.tray.length >= 3 && status.state === 'word') {
      text(`worth ${trayValue(brewing) + lengthBonus(trayWord(brewing).length)}+ points before combo`, W / 2, 540, 15, '#8fbf9a', SANS);
    }

    // Brew button.
    const brewRect = rect(W / 2 - 130, 560, 260, 56);
    button(brewRect, 'BREW  ⏎', brewing.tray.length >= 3 ? undefined : 'needs 3+ letters', brewing.tray.length >= 3);
    renderer.hits.brew = brewRect;

    // Feedback line: what the last brew did.
    if (brewing.message && now - brewing.messageAt < 5000) {
      text(brewing.message, W / 2, 648, 20, brewing.messageKind === 'good' ? '#7be3a2' : '#ff9d9d', SANS, 'center', 'bold');
    }
    text('ENTER brew  ·  BACKSPACE take back  ·  click a tray letter to remove it  ·  ESC pause', W / 2, 688, 15, '#8f7cc0', SANS);
    renderer.hits.start = null;
    renderer.hits.again = null;
  }

  function drawPaused(state, now) {
    drawPlay(state, now);
    ctx.fillStyle = 'rgba(10, 4, 28, 0.72)';
    ctx.fillRect(0, 0, W, H);
    text('PAUSED', W / 2, 300, 64, '#f5c542', SERIF, 'center', 'bold');
    text('The cauldron keeps its letters. Take a breath.', W / 2, 360, 20, '#e8d9ff', SANS);
    text('ESC or P to keep brewing', W / 2, 400, 18, '#c9b8f0', SANS);
  }

  function drawOver(state, now) {
    background(now);
    text('TIME’S UP — THE CAULDRON COOLS', W / 2, 88, 40, '#f5c542', SERIF, 'center', 'bold');
    text(`Rank: ${rankFor(state.gold)}`, W / 2, 140, 26, '#e8d9ff', SANS, 'center', 'bold');
    const panel = rect(W / 2 - 300, 176, 600, 250);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.30)';
    roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 16);
    ctx.fill();
    ctx.strokeStyle = '#6b4fae';
    ctx.lineWidth = 2;
    ctx.stroke();
    const rows = [
      ['Gold earned', String(state.gold)],
      ['Words brewed', String(state.stats.words)],
      ['Orders filled', String(state.stats.orders)],
      ['Longest word', state.stats.longest ? `"${state.stats.longest.toUpperCase()}"` : '—'],
      ['Best single brew', state.stats.bestBrew ? `"${state.stats.bestBrew.word.toUpperCase()}" · ${state.stats.bestBrew.gold} gold` : '—'],
      ['Best combo', `x${state.stats.bestCombo}`],
    ];
    rows.forEach(([label, value], i) => {
      const y = 206 + i * 36;
      text(label, panel.x + 28, y, 20, '#c9b8f0', SANS, 'left');
      text(value, panel.x + panel.w - 28, y, 20, '#ffffff', SANS, 'right', 'bold');
    });
    if (state.gold >= state.best) {
      text('★ NEW BEST GOLD ★', W / 2, 458, 24, '#58d68d', SANS, 'center', 'bold');
    } else {
      text(`Best gold: ${state.best}`, W / 2, 458, 20, '#c9b8f0', SANS);
    }
    const again = rect(W / 2 - 170, 500, 340, 62);
    button(again, 'BREW AGAIN', 'or press ENTER');
    renderer.hits.again = again;
    renderer.hits.tiles = [];
    renderer.hits.tray = [];
    renderer.hits.brew = null;
    renderer.hits.start = null;
  }

  return {
    ...renderer,
    resize,
    draw(state, screen, now) {
      resize();
      frame();
      if (screen === SCREEN_TITLE) drawTitle(state, now);
      else if (screen === SCREEN_PLAY) drawPlay(state, now);
      else if (screen === SCREEN_PAUSED) drawPaused(state, now);
      else drawOver(state, now);
    },
    hitAt(x, y) {
      const hits = renderer.hits;
      if (hits.start && inside(hits.start, x, y)) return { kind: 'start' };
      if (hits.again && inside(hits.again, x, y)) return { kind: 'again' };
      if (hits.brew && inside(hits.brew, x, y)) return { kind: 'brew' };
      for (const h of hits.tiles) if (inside(h.rect, x, y)) return { kind: 'tile', tile: h.tile };
      for (const h of hits.tray) if (inside(h.rect, x, y)) return { kind: 'trayTile', tile: h.tile };
      return null;
    },
  };
}
