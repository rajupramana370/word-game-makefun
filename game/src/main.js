// main.js — input (mouse, touch, keyboard), timer loop, records, daily seed, sharing.
import { areNeighbours, dailySeed, neighbours } from "./board.js";
import {
  applyTimePenalty,
  createGame,
  hintPath,
  longestWord,
  resultSummary,
  shuffleBoard,
  submitWord,
  tickGame,
  TARGET_LINKS,
} from "./game.js";
import {
  buildBoard,
  flashHint,
  hideOverlay,
  popTiles,
  renderGame,
  renderRecords,
  showOverlay,
} from "./render.js";
import { applyShotStage } from "./shots.js";
import {
  isSoundEnabled,
  playEcho,
  playLink,
  playLose,
  playReject,
  playReverse,
  playTile,
  playWin,
  setSoundEnabled,
} from "./audio.js";

const params = new URLSearchParams(location.search);
const shot = params.get("shot");
let mode = params.has("daily") ? "daily" : "free";
let game = createGame(mode === "daily" ? dailySeed() : (Date.now() % 2147483647) + 1);
let dragging = false;
let recordedThisRun = false;

function modeLine() {
  return mode === "daily"
    ? `Daily chain · ${new Date().toLocaleDateString()} · same board for everyone today`
    : "Free play · a fresh board every run";
}

function draw() {
  renderGame(game, modeLine());
}

function loadRecords() {
  try {
    return JSON.parse(localStorage.getItem("kata-rantai-records") || "[]");
  } catch {
    return [];
  }
}

function dailyStreak() {
  try {
    const data = JSON.parse(localStorage.getItem("kata-rantai-streak") || "{}");
    return data.streak || 0;
  } catch {
    return 0;
  }
}

function saveRecord() {
  if (recordedThisRun || shot) return;
  recordedThisRun = true;
  const records = loadRecords();
  records.push({
    score: game.score,
    links: game.chain.length,
    won: game.phase === "won",
    date: new Date().toLocaleDateString(),
  });
  records.sort((a, b) => b.score - a.score);
  localStorage.setItem("kata-rantai-records", JSON.stringify(records.slice(0, 5)));
  if (mode === "daily") {
    const today = dailySeed();
    const data = JSON.parse(localStorage.getItem("kata-rantai-streak") || "{}");
    if (data.last !== today) {
      const yesterday = dailySeed(new Date(Date.now() - 86400000));
      data.streak = data.last === yesterday ? (data.streak || 0) + 1 : 1;
      data.last = today;
      localStorage.setItem("kata-rantai-streak", JSON.stringify(data));
    }
  }
  renderRecords(loadRecords(), dailyStreak());
}

function endOverlay() {
  saveRecord();
  const won = game.phase === "won";
  showOverlay({
    title: won ? "🎉 Chain complete!" : "⏰ The chain broke",
    text: won
      ? `You forged all ${TARGET_LINKS} links with ${Math.ceil(game.timeLeft)} seconds to spare.`
      : `Time ran out at ${game.chain.length} of ${TARGET_LINKS} links. The next link needed ${game.targetLetter ?? "any word"}.`,
    stats: `Score <b>${game.score}</b> · Best combo <b>×${game.bestCombo}</b><br>` +
      `Longest word <b>${longestWord(game) || "—"}</b> · Hints used <b>${game.hintsUsed}</b><br>` +
      game.chain.map((link) => link.word).join(" → "),
    mainLabel: "Play again",
  });
  if (won) playWin();
  else playLose();
}

function trySubmit() {
  if (game.phase !== "playing") return;
  const used = [...game.selection];
  const result = submitWord(game);
  if (!result.accepted) {
    game.message = result.reason;
    playReject();
    draw();
    return;
  }
  popTiles(used);
  if (result.won) {
    game.message = "";
    draw();
    endOverlay();
    return;
  }
  game.message = result.echo
    ? `◎ ECHO! ${result.word} +${result.points} and +3s`
    : `✓ ${result.word} links for +${result.points}`;
  if (result.reverseNext) playReverse();
  else if (result.echo) playEcho();
  else playLink(game.combo);
  draw();
}

function selectTile(index) {
  if (game.phase !== "playing") return;
  game.message = "";
  const at = game.selection.indexOf(index);
  if (at !== -1) {
    // Clicking a selected tile rewinds the path back to it.
    game.selection = game.selection.slice(0, at + 1);
    draw();
    return;
  }
  const last = game.selection.at(-1);
  if (last === undefined || areNeighbours(last, index)) {
    game.selection.push(index);
    playTile(game.selection.length);
  } else {
    game.selection = [index];
    playTile(1);
  }
  draw();
}

function onTile(index, kind) {
  if (kind === "down") {
    dragging = true;
    selectTile(index);
  } else if (kind === "enter" && dragging && !game.selection.includes(index)) {
    const last = game.selection.at(-1);
    if (last !== undefined && areNeighbours(last, index)) selectTile(index);
  }
}

function typeLetter(letter) {
  if (game.phase !== "playing") return;
  const last = game.selection.at(-1);
  const pool = last === undefined ? game.board.map((_, i) => i) : neighbours(last);
  const match = pool.find(
    (index) => game.board[index] === letter && !game.selection.includes(index),
  );
  if (match !== undefined) selectTile(match);
  else {
    game.message = last === undefined ? `No ${letter} tile on the board` : `No neighbouring ${letter} tile`;
    playReject();
    draw();
  }
}

function newGame(nextMode = mode) {
  mode = nextMode;
  game = createGame(mode === "daily" ? dailySeed() : (Date.now() % 2147483647) + 1);
  recordedThisRun = false;
  hideOverlay();
  draw();
}

function togglePause() {
  if (game.phase === "playing") {
    game.phase = "paused";
    showOverlay({
      title: "⏸ Paused",
      text: `Your chain waits at ${game.chain.length} links. ${game.targetLetter ? `Next link starts with ${game.targetLetter}.` : ""}`,
      stats: `Score <b>${game.score}</b> · Time left <b>${Math.ceil(game.timeLeft)}s</b>`,
      mainLabel: "Resume",
    });
  } else if (game.phase === "paused") {
    game.phase = "playing";
    hideOverlay();
  }
  draw();
}

buildBoard(onTile);
window.addEventListener("pointerup", () => {
  dragging = false;
});

document.getElementById("btn-submit").addEventListener("click", trySubmit);
document.getElementById("btn-clear").addEventListener("click", () => {
  game.selection = [];
  game.message = "";
  draw();
});
document.getElementById("btn-hint").addEventListener("click", () => {
  if (game.phase !== "playing") return;
  const path = hintPath(game);
  game.hintsUsed++;
  applyTimePenalty(game, 5);
  game.message = path ? "Hint: follow the flashing tiles (−5s)" : "No hint on this board — shuffle!";
  if (path) flashHint(path);
  draw();
  if (game.phase === "lost") endOverlay();
});
document.getElementById("btn-shuffle").addEventListener("click", () => {
  if (game.phase !== "playing") return;
  shuffleBoard(game);
  applyTimePenalty(game, 3);
  game.message = "Shuffled (−3s) — a fresh link is planted";
  draw();
  if (game.phase === "lost") endOverlay();
});
document.getElementById("btn-pause").addEventListener("click", togglePause);
document.getElementById("btn-restart").addEventListener("click", () => newGame());
document.getElementById("btn-daily").addEventListener("click", () => newGame("daily"));
document.getElementById("btn-sound").addEventListener("click", (event) => {
  setSoundEnabled(!isSoundEnabled());
  event.currentTarget.textContent = isSoundEnabled() ? "Sound on" : "Sound off";
  event.currentTarget.setAttribute("aria-pressed", String(isSoundEnabled()));
});
document.getElementById("btn-share").addEventListener("click", async () => {
  const text = `KATA RANTAI — ${resultSummary(game)}\n${game.chain.map((l) => l.word).join(" → ")}`;
  try {
    await navigator.clipboard.writeText(text);
    game.message = "Result copied — paste it anywhere to share";
  } catch {
    game.message = text;
  }
  draw();
});
document.getElementById("btn-overlay-main").addEventListener("click", () => {
  if (game.phase === "paused") togglePause();
  else newGame();
});
document.getElementById("btn-overlay-restart").addEventListener("click", () => newGame());

window.addEventListener("keydown", (event) => {
  if (event.key === "Enter") trySubmit();
  else if (event.key === "Backspace") {
    game.selection.pop();
    draw();
  } else if (event.key === "Escape") {
    game.selection = [];
    draw();
  } else if (/^[a-zA-Z]$/.test(event.key)) typeLetter(event.key.toUpperCase());
});

if (shot && applyShotStage(game, shot)) {
  if (shot === "end") {
    draw();
    showOverlay({
      title: "🎉 Chain complete!",
      text: `You forged all ${TARGET_LINKS} links with 21 seconds to spare.`,
      stats: `Score <b>${game.score}</b> · Best combo <b>×${game.bestCombo}</b><br>` +
        `Longest word <b>PLANET</b> · Hints used <b>0</b><br>` +
        game.chain.map((link) => link.word).join(" → "),
      mainLabel: "Play again",
    });
  }
} else {
  let lastFrame = performance.now();
  setInterval(() => {
    const now = performance.now();
    tickGame(game, (now - lastFrame) / 1000);
    lastFrame = now;
    if (game.phase === "lost" && !recordedThisRun) endOverlay();
    draw();
  }, 200);
}

renderRecords(loadRecords(), dailyStreak());
draw();
