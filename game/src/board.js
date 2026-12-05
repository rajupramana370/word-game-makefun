// board.js — the 5×5 letter board: seeded dealing, neighbour paths, and planting a
// fair chain word so the next link is always findable on the tiles.
import { wordsStartingWith } from "./words.js";

export const BOARD_SIZE = 5;
const LETTER_BAG =
  "EEEEEEEEAAAAAAAIIIIIIIOOOOOONNNNNNRRRRRRTTTTTTLLLLSSSSUUUUDDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ";

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function dailySeed(date = new Date()) {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

export function randomLetter(rng) {
  return LETTER_BAG[Math.floor(rng() * LETTER_BAG.length)];
}

export function dealBoard(rng) {
  return Array.from({ length: BOARD_SIZE * BOARD_SIZE }, () => randomLetter(rng));
}

export function neighbours(index) {
  const row = Math.floor(index / BOARD_SIZE);
  const col = index % BOARD_SIZE;
  const result = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = row + dr;
      const c = col + dc;
      if (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE) result.push(r * BOARD_SIZE + c);
    }
  }
  return result;
}

export function areNeighbours(a, b) {
  return neighbours(a).includes(b);
}

function randomPath(rng, length, avoid = new Set()) {
  for (let attempt = 0; attempt < 80; attempt++) {
    const start = Math.floor(rng() * BOARD_SIZE * BOARD_SIZE);
    if (avoid.has(start)) continue;
    const path = [start];
    while (path.length < length) {
      const options = neighbours(path[path.length - 1]).filter(
        (index) => !path.includes(index) && !avoid.has(index),
      );
      if (options.length === 0) break;
      path.push(options[Math.floor(rng() * options.length)]);
    }
    if (path.length === length) return path;
  }
  return null;
}

// Plant one dictionary word starting with `letter` onto the board and return its path,
// so a player who is stuck always has a real link waiting among the tiles.
export function plantChainWord(board, rng, letter, avoid = new Set()) {
  const candidates = wordsStartingWith(letter, 3, 6);
  if (candidates.length === 0) return null;
  for (let attempt = 0; attempt < 24; attempt++) {
    const word = candidates[Math.floor(rng() * candidates.length)];
    const path = randomPath(rng, word.length, avoid);
    if (!path) continue;
    path.forEach((index, i) => {
      board[index] = word[i];
    });
    return { word, path };
  }
  return null;
}

export function refillTiles(board, rng, usedIndexes) {
  for (const index of usedIndexes) board[index] = randomLetter(rng);
}

export function findWordPath(board, word) {
  const target = word.toUpperCase();
  function walk(index, pos, seen) {
    if (board[index] !== target[pos]) return null;
    if (pos === target.length - 1) return [index];
    for (const next of neighbours(index)) {
      if (seen.has(next)) continue;
      seen.add(next);
      const rest = walk(next, pos + 1, seen);
      if (rest) return [index, ...rest];
      seen.delete(next);
    }
    return null;
  }
  for (let start = 0; start < board.length; start++) {
    const path = walk(start, 0, new Set([start]));
    if (path) return path;
  }
  return null;
}
