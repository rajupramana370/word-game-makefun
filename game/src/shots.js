// shots.js — deterministic staged states for screenshots (?shot=play|howto|reverse|end).
// Each stage is the real game state, arranged so a screenshot proves the core loop.
import { findWordPath } from "./board.js";

const STAGED_BOARD = [
  "P", "L", "A", "N", "S",
  "T", "E", "T", "I", "G",
  "R", "I", "V", "E", "R",
  "O", "C", "E", "A", "N",
  "M", "O", "O", "N", "E",
];

function stageChain(game, links) {
  game.board.splice(0, game.board.length, ...STAGED_BOARD);
  game.chain = links;
  game.score = links.reduce((sum, link) => sum + link.points, 0);
  game.combo = Math.min(8, links.length + 1);
  game.bestCombo = game.combo;
  game.timeLeft = 63;
  game.phase = "playing";
  game.lastLinkAt = Date.now();
}

export function applyShotStage(game, shot) {
  if (shot === "howto") {
    stageChain(game, []);
    game.score = 0;
    game.combo = 1;
    game.timeLeft = 90;
    game.targetLetter = null;
    game.reverseNext = false;
    game.selection = findWordPath(game.board, "RIVER") ?? [];
    return true;
  }
  if (shot === "play") {
    stageChain(game, [
      { word: "PLANET", reverse: false, echo: false, points: 84 },
      { word: "TIGER", reverse: false, echo: false, points: 96 },
      { word: "RIVER", reverse: false, echo: false, points: 112 },
    ]);
    game.targetLetter = "R";
    game.reverseNext = false;
    game.selection = [];
    game.message = "✓ RIVER links! Next starts with R";
    return true;
  }
  if (shot === "reverse") {
    stageChain(game, [
      { word: "PLANET", reverse: false, echo: false, points: 84 },
      { word: "TIGER", reverse: false, echo: false, points: 96 },
      { word: "RIVER", reverse: false, echo: false, points: 112 },
      { word: "RABBIT", reverse: false, echo: false, points: 130 },
      { word: "TULIP", reverse: false, echo: false, points: 145 },
    ]);
    game.targetLetter = "T";
    game.reverseNext = true;
    game.selection = findWordPath(game.board, "TIGER") ?? [];
    game.message = "";
    return true;
  }
  if (shot === "end") {
    stageChain(game, [
      { word: "PLANET", reverse: false, echo: false, points: 84 },
      { word: "TIGER", reverse: false, echo: false, points: 96 },
      { word: "RIVER", reverse: false, echo: false, points: 112 },
      { word: "RABBIT", reverse: false, echo: false, points: 130 },
      { word: "TULIP", reverse: false, echo: false, points: 145 },
      { word: "TIGER", reverse: true, echo: false, points: 160 },
      { word: "RIVER", reverse: false, echo: false, points: 175 },
      { word: "RABBIT", reverse: false, echo: false, points: 190 },
      { word: "TULIP", reverse: false, echo: false, points: 205 },
      { word: "PLANET", reverse: false, echo: false, points: 220 },
      { word: "TIGER", reverse: true, echo: false, points: 240 },
      { word: "RIVER", reverse: false, echo: true, points: 265 },
    ]);
    game.phase = "won";
    game.timeLeft = 21;
    game.targetLetter = null;
    game.reverseNext = false;
    game.selection = [];
    return true;
  }
  return false;
}
