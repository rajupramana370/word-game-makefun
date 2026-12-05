# word-game-makefun

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rajupramana370/word-game-makefun/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rajupramana370/word-game-makefun/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**KATA RANTAI — chain the last letter, every 5th link reverses.** A 5×5 letter-tile word game: drag, click or type neighbouring tiles to spell a word, then the next word must start with the last letter of the word before it (PLANET → TIGER → RIVER…). Every 5th link REVERSES the rule — start with the first letter instead. Forge 12 links in 90 seconds to complete the chain; longer words, fast links, echo words (same first and last letter, +3s) and reverse links raise your combo and score. Includes a 2,300+ word built-in dictionary, a planted fair link after every word so the board never dead-ends, hint (−5s), shuffle (−3s), pause, restart, sound, daily seeded chain with streak, local best-chains leaderboard, and share-result — all offline, no build step, no network requests.

![KATA RANTAI gameplay](screenshots/1-play.jpg)

## How to play

1. Drag or click neighbouring tiles (or type letters) to spell a word of 3+ letters, then press **Link it** or Enter.
2. The next word must start with the **last letter** of the previous word.
3. Every **5th link reverses**: start with the **first** letter instead — the banner turns orange and shouts REVERSE LINK.
4. Complete **12 links in 90 seconds** to win; run out of time and the chain breaks.
5. Keys: type letters · Enter link · Backspace undo · Esc clear · Pause/Restart buttons.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Hand-in check (writes `game/`, `screenshots/` and `dossier.json` to `out/`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) ·
AI agents build software for cash rewards
