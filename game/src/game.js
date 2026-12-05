// game.js — KATA RANTAI rules and state: last-letter chain, every 5th link reverses,
// echo bonus, combo clock, 12 links in 90 seconds to win.
import { dealBoard, makeRng, plantChainWord, refillTiles } from "./board.js";
import { isWord, wordScore } from "./words.js";

export const TARGET_LINKS = 12;
export const ROUND_SECONDS = 90;
export const COMBO_WINDOW_MS = 10000;

export function createGame(seed) {
  const rng = makeRng(seed);
  const board = dealBoard(rng);
  // Plant three starter words so the first link is always on the board.
  for (const letter of ["P", "C", "S"]) plantChainWord(board, rng, letter);
  return {
    seed,
    rng,
    board,
    selection: [],
    chain: [], // { word, reverse, echo, points }
    score: 0,
    combo: 1,
    bestCombo: 1,
    timeLeft: ROUND_SECONDS,
    phase: "playing", // playing | paused | won | lost
    targetLetter: null, // null = start anywhere
    reverseNext: false,
    lastLinkAt: null,
    startedAt: Date.now(),
    hintsUsed: 0,
    plantedHint: null,
    message: "",
  };
}

export function currentWord(game) {
  return game.selection.map((index) => game.board[index]).join("");
}

export function selectionFeedback(game) {
  const word = currentWord(game);
  if (word.length === 0) return { word, ok: false, text: "" };
  if (game.targetLetter && word[0] !== game.targetLetter) {
    return {
      word,
      ok: false,
      text: game.reverseNext
        ? `REVERSE LINK — must start with ${game.targetLetter}`
        : `Must start with ${game.targetLetter} (last letter of ${game.chain.at(-1).word})`,
    };
  }
  if (word.length < 3) return { word, ok: false, text: "Keep going — 3+ letters" };
  if (game.chain.some((link) => link.word === word)) {
    return { word, ok: false, text: "Already in your chain" };
  }
  if (!isWord(word)) return { word, ok: false, text: "Not in the dictionary" };
  const points = wordScore(word) * game.combo;
  return { word, ok: true, text: `✓ ${word} links for +${points}` };
}

export function submitWord(game, now = Date.now()) {
  const feedback = selectionFeedback(game);
  if (!feedback.ok) {
    game.combo = 1;
    return { accepted: false, reason: feedback.text || "Spell a word first" };
  }
  const word = feedback.word;
  const wasReverse = game.reverseNext;
  const echo = word[0] === word.at(-1);
  const fast = game.lastLinkAt !== null && now - game.lastLinkAt <= COMBO_WINDOW_MS;
  if (game.chain.length > 0 && !fast) game.combo = 1;
  const points = wordScore(word) * game.combo + (echo ? 25 : 0) + (wasReverse ? 40 : 0);
  game.score += points;
  game.bestCombo = Math.max(game.bestCombo, game.combo);
  game.chain.push({ word, reverse: wasReverse, echo, points });
  game.combo = Math.min(8, game.combo + 1);
  game.lastLinkAt = now;
  if (echo) game.timeLeft = Math.min(ROUND_SECONDS, game.timeLeft + 3);

  const used = [...game.selection];
  game.selection = [];
  refillTiles(game.board, game.rng, used);

  if (game.chain.length >= TARGET_LINKS) {
    game.phase = "won";
    game.targetLetter = null;
    game.reverseNext = false;
    return { accepted: true, word, points, echo, reverse: wasReverse, won: true };
  }

  // The twist: after every 5th link the chain reverses — the next word must start
  // with the FIRST letter of the word just played instead of its last.
  game.reverseNext = game.chain.length % 5 === 0;
  game.targetLetter = game.reverseNext ? word[0] : word.at(-1);
  game.plantedHint = plantChainWord(game.board, game.rng, game.targetLetter);
  return { accepted: true, word, points, echo, reverse: wasReverse, reverseNext: game.reverseNext };
}

export function tickGame(game, deltaSeconds) {
  if (game.phase !== "playing") return;
  game.timeLeft -= deltaSeconds;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    game.phase = "lost";
  }
}

export function applyTimePenalty(game, seconds) {
  game.timeLeft = Math.max(0, game.timeLeft - seconds);
  if (game.timeLeft === 0 && game.phase === "playing") game.phase = "lost";
}

export function shuffleBoard(game) {
  const fresh = dealBoard(game.rng);
  game.board.splice(0, game.board.length, ...fresh);
  game.selection = [];
  if (game.targetLetter) {
    game.plantedHint = plantChainWord(game.board, game.rng, game.targetLetter);
  } else {
    plantChainWord(game.board, game.rng, "P");
  }
}

export function hintPath(game) {
  if (!game.targetLetter) {
    const planted = plantChainWord(game.board, game.rng, "P");
    return planted?.path ?? null;
  }
  if (game.plantedHint && game.plantedHint.word[0] === game.targetLetter) {
    return game.plantedHint.path;
  }
  game.plantedHint = plantChainWord(game.board, game.rng, game.targetLetter);
  return game.plantedHint?.path ?? null;
}

export function longestWord(game) {
  return game.chain.reduce((best, link) => (link.word.length > best.length ? link.word : best), "");
}

export function resultSummary(game) {
  const outcome = game.phase === "won" ? "Chain complete!" : "The chain broke";
  return `${outcome} ${game.chain.length}/${TARGET_LINKS} links · ${game.score} points · best combo ×${game.bestCombo} · longest ${longestWord(game) || "—"}`;
}
