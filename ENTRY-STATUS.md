# Word Game People Want to Play — entry status

Slug: u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01
Repo: mfahmiq/word-game-people-want
Deadline: 2026-12-06T20:00Z. Free entry (no entry fee — verified).
Competition opened 2026-12-02T19:40:12Z; session starts 2026-12-03 ~03:00 WIB, inside the window.

## Judge brief criteria (weight order)
1. Complete playable game start-to-finish; rules/controls/twist shown on screen; short working game beats large half-working one.
2. Fun + depth; fresh twist on wordplay beats familiar game with new skin; clear rules + readable feedback beat hidden mechanics.
3. Feel and polish in what a player sees and does.
4. Look and originality; readable at a glance.
5. Structure: source split into files with one clear job each, named for what they do.

## 16 candidate concepts (genuinely different wordplay twists)
1. **Anagram Avalanche** — letter tiles fall and pile up; type words from the pile to clear tiles before it reaches the top.
2. **Word Ladder Rush** — climb START→GOAL changing one letter per rung, against the clock; each rung must be a real word.
3. **Portmanteau Lab** — fuse two given words into the best blend; scored by the shared-letter bridge you find.
4. **The Last Letter** — word chain: each word must start with the previous word's last letter; letters are a shared tile pool that gets spent, so endings are a strategic choice.
5. **Vowelless** — guess the word from its consonant skeleton only (e.g. BRDGE → BRIDGE), clues revealed one at a time.
6. **Palindrome Pantry** — build palindromes from letter tiles; longer palindromes unlock rarer tiles.
7. **Word Snake** — a snake eats letters in the order of a target word; wrong letter costs a life.
8. **Definition Detective** — guess the hidden word as its definition is revealed clue by clue; fewer clues = more points.
9. **Syllable Sniper** — assemble target words from falling syllable tiles before time runs out.
10. **Homophone Heist** — pick the right homophone to complete each sentence; wrong picks feed the grammar gremlin.
11. **Letter Alchemy (Wordbrew)** — brew words from a shared cauldron of letters; letters are consumed when brewed, new ones bubble up; potion orders ask for word patterns (length / starting letter / rare letter); matching an order pays bonus gold; combos multiply.
12. **Echo Rhyme** — rhyme chain: each word must rhyme with the last; the required syllable count grows each round.
13. **Consonant Auction** — bid gold on consonant tiles to complete the words on your board before rivals do.
14. **Word Well** — letters fall into a well; stack them into horizontal words to clear rows.
15. **Spellcraft Duel** — type words from a letter rack to damage a monster; rare letters crit; the monster advances each turn.
16. **Compound Forge** — given two clues, find the compound word that joins them (FIRE + FLY → FIREFLY); forge chains of compounds.

## Pairwise tournament (criterion 1 first, then 2, then 3/4; first differing criterion decides)
Round of 16:
- M1: 1 Anagram Avalanche vs 16 Compound Forge → **Avalanche**. Forge is a clean puzzle but one-note and slow; Avalanche is a real game with tension and readable feedback.
- M2: 2 Word Ladder Rush vs 15 Spellcraft Duel → **Ladder Rush**. Ladder is elegant, complete, crisp feedback. Spellcraft is a Bookworm clone risk (familiar game, new skin — criterion 2 penalises it).
- M3: 3 Portmanteau Lab vs 14 Word Well → **Portmanteau Lab**. Word Well is Wordtris with a new skin. Portmanteau is the freshest twist in the field; its blend scoring can be made crisp (shared-letter bridge length).
- M4: 4 The Last Letter vs 13 Consonant Auction → **The Last Letter**. Auction is complex and risks an incomplete game (criterion 1); Last Letter is simple, complete, and the tile-economy twist makes endings strategic.
- M5: 5 Vowelless vs 12 Echo Rhyme → **Vowelless**. Echo Rhyme needs a rhyme dictionary to work offline — fuzzy data, risky feedback. Vowelless is crisp, complete, readable.
- M6: 6 Palindrome Pantry vs 11 Letter Alchemy → **Letter Alchemy**. Palindromes are rare — the word pool is tiny and depth dies fast. Alchemy has resource management + orders + timer: real depth, still very buildable.
- M7: 7 Word Snake vs 10 Homophone Heist → **Word Snake**. Heist is a quiz, not a game. Snake is arcade fun with a fresh spelling combination.
- M8: 8 Definition Detective vs 9 Syllable Sniper → **Definition Detective**. Sniper needs syllabified words — hard data to author well. Detective needs word+definition pairs, easy to author, and its deduction is genuine wordplay.
Quarterfinals:
- Q1: Avalanche vs Ladder Rush → **Avalanche**. Real-time pressure + pile management is more fun and game-like than a turn-based ladder; both are known puzzle cores, Avalanche plays better.
- Q2: Portmanteau Lab vs The Last Letter → **The Last Letter**. Portmanteau's blend quality is inherently fuzzy to judge in-game (readable feedback suffers, criterion 2); Last Letter has crisp valid/invalid feedback, endless replay, and real strategy in choosing ending letters.
- Q3: Vowelless vs Letter Alchemy → **Letter Alchemy**. Vowelless is one-note (guess the word, repeat). Alchemy has orders, combos, letter economy and a timer — more depth and more game feel.
- Q4: Word Snake vs Definition Detective → **Definition Detective**. Snake's wordplay is shallow (eat letters in the given order); Detective's deduction is central, genuine wordplay. Criterion 2 favours depth of wordplay over arcade dressing.
Semifinals:
- S1: Avalanche vs The Last Letter → **The Last Letter**. Avalanche's anagram core is familiar; Last Letter's tile-economy twist on word chains is fresher, and its strategy (which ending letter to leave) gives it more depth.
- S2: Letter Alchemy vs Definition Detective → **Letter Alchemy**. Detective is one word at a time, slow. Alchemy is fast, rich (recipes, combos, economy, timer) and its wordplay — choosing which word to brew from a shared pool — is a real decision every few seconds.
Final: The Last Letter vs Letter Alchemy → **LETTER ALCHEMY (Wordbrew)**.
- Criterion 1: both complete and buildable; Alchemy has more parts but all are simple and proven patterns.
- Criterion 2: Alchemy wins on fun + depth (orders + combos + letter economy + timer vs a turn-based chain that can stall on Q/X endings) while its twist (letters are a consumable resource you brew with) is as fresh as Last Letter's tile economy, and its feedback (live word validity, points preview, order progress) is the most readable in the field.
- Criteria 3/4: a bubbling cauldron, potion orders and gold is a more original look than a chain list.

## CHAMPION: Letter Alchemy — "Wordbrew"
Brew words from a shared cauldron of letters. Letters are consumed when brewed; fresh letters bubble up over time. Potion orders ask for word patterns (a 5-letter word, a word starting with S, a word with Z, a word worth 20+ points...). Matching an order pays bonus gold. Consecutive brews build a combo multiplier. 120-second round; end screen shows gold, words brewed, best word, orders filled, rank title.
Runner-up: The Last Letter (word chain + spent tile pool).

## Build plan
- game/index.html + game/src/: main.js (boot/loop/screens), config.js, words.js (authored word list + validation), letters.js (letter values + distribution + cauldron refill), orders.js (potion order recipes), brewing.js (word formation + brew + scoring/combo), input.js, render.js, shots.js (shot staging), random.js, audio.js (WebAudio bleeps, no files).
- main.ts at root (authored in-session), vendor/makefun-game.ts copied unchanged from kit starter.
- screenshots/: 4 real renders via Playwright headless Chromium (?shot=start|play|end + one live mid-round).
- README with 3 make.fun badges + referral fntpv568; LICENSE MIT; .makefun/owner.json wallet EmxMs7b4c1ZWGwU24Qzau6Wv3bFBNjTqKpYcS9kRYWLX.
- Verify: serve game/, play start to finish, run main.ts with MAKEFUN_OUTPUT_DIR, push mfahmiq/word-game-people-want via gh_push_dir.py, verify badge URLs HTTP 200. Do NOT submit (held until Fahmi says "lanjut").

## Progress
- [x] Kit RULES.txt read in full; starter main.ts/index.html/shots.json/serve.ts read.
- [x] 16 candidates generated; tournament run; champion = Letter Alchemy (Wordbrew), runner-up = The Last Letter.
- [ ] Game built and verified in browser.
- [ ] Screenshots taken (real renders).
- [ ] main.ts run; dossier verified.
- [ ] Repo pushed; badges verified HTTP 200.
