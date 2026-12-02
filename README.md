# Wordbrew — Letter Alchemy

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mfahmiq/word-game-people-want/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mfahmiq/word-game-people-want/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A word game with a twist: **letters are a resource**. You brew words from a
shared cauldron of letter tiles — and every word you brew *consumes* its
letters. Fresh letters bubble up slowly, so each word spends the letters the
next word needs. Potion orders ask for word patterns (a 5-letter word, a word
starting with S, a word with Z in it, a word worth 20+ points) and pay bonus
gold when a brewed word matches them. Chain brews to raise your combo up to
x5. You have 120 seconds; the most gold wins the rank of Grand Word Alchemist.

Built for the make.fun bounty "Build a Word Game People Want to Play"
($100, top 10 share). Referral code: `fntpv568`.

## How to play

1. **Build a word** — click cauldron letters, or just type on the keyboard.
   Words are 3–7 letters; the tray tells you live whether it is a word yet.
2. **Brew it** — press ENTER or the BREW button. A real word pays gold: its
   letters' values (rare letters pay more) plus a length bonus, times your
   combo multiplier.
3. **Fill potion orders** — a brewed word that matches an order's pattern
   fills it for bonus gold. Orders run out of patience, and an expired order
   breaks your combo.
4. **Mind the cauldron** — brewed letters vanish; new ones bubble up one at a
   time. A bad brew (not a word, or too short) costs nothing but your combo.

## Controls

- Mouse: click a cauldron tile to add its letter; click a tray letter to take
  it back; click BREW to brew.
- Keyboard: type letters, ENTER to brew, BACKSPACE to take the last letter
  back, ESC or P to pause.

## Run it

Serve `game/` with any static server and open `index.html` — no build step,
no network, no install:

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

`main.ts` (Node 22, standard library only) hands the game in: it copies
`game/` and `screenshots/` to `/output` and writes `/output/dossier.json`.

## Layout

- `game/index.html` — the page; `game/src/main.js` — boot, loop, screens
- `game/src/config.js` — every tuning number; `game/src/random.js` — seeded RNG
- `game/src/words.js` — the 2,551-word dictionary + validation and scoring
- `game/src/letters.js` — letter values, the draw bag, and the cauldron
- `game/src/orders.js` — potion order recipes and patience
- `game/src/brewing.js` — the word tray, brewing, gold, and combos
- `game/src/input.js` — keyboard + mouse; `game/src/render.js` — all drawing
- `game/src/shots.js` — deterministic screenshot scenes; `game/src/audio.js` — synthesized bleeps
