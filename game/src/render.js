// render.js — draws the board, chain ribbon, HUD and overlays from game state.
import { letterScore } from "./words.js";
import { currentWord, selectionFeedback, TARGET_LINKS } from "./game.js";

const el = (id) => document.getElementById(id);

export function buildBoard(onTile) {
  const board = el("board");
  board.innerHTML = "";
  for (let index = 0; index < 25; index++) {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "tile";
    tile.dataset.index = String(index);
    tile.setAttribute("role", "gridcell");
    tile.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      onTile(index, "down");
    });
    tile.addEventListener("pointerenter", () => onTile(index, "enter"));
    board.append(tile);
  }
}

export function renderGame(game, modeLine) {
  el("score").textContent = String(game.score);
  el("combo").textContent = `×${game.combo}`;
  el("links").textContent = `${game.chain.length}/${TARGET_LINKS}`;
  el("time").textContent = String(Math.ceil(game.timeLeft));
  el("time-box").classList.toggle("low", game.timeLeft <= 15 && game.phase === "playing");
  if (modeLine) el("mode-line").textContent = modeLine;

  const banner = el("target-banner");
  banner.classList.toggle("reverse", game.reverseNext);
  if (game.phase === "won") banner.textContent = "🎉 Chain complete — 12 links forged!";
  else if (game.phase === "lost") banner.textContent = "⏰ Time up — the chain broke";
  else if (!game.targetLetter) banner.textContent = "Start anywhere — spell a word of 3+ letters";
  else if (game.reverseNext) {
    banner.innerHTML = `↩ REVERSE LINK! Start with <span class="big-letter">${game.targetLetter}</span> — first letter of ${game.chain.at(-1).word}`;
  } else {
    banner.innerHTML = `Next link starts with <span class="big-letter">${game.targetLetter}</span> — last letter of ${game.chain.at(-1).word}`;
  }

  const ribbon = el("chain-ribbon");
  if (game.chain.length === 0) {
    ribbon.innerHTML = `<span class="empty">Your chain will grow here: PLANET → TIGER → RIVER → …</span>`;
  } else {
    ribbon.innerHTML = game.chain
      .map((link, i) => {
        const word = link.reverse
          ? `<b>${link.word[0]}</b>${link.word.slice(1)}`
          : `${link.word.slice(0, -1)}<b>${link.word.at(-1)}</b>`;
        const arrow = i === 0 ? "" : `<span class="chain-arrow">${link.reverse ? "↩" : "→"}</span>`;
        return `${arrow}<span class="chain-word${link.reverse ? " reverse" : ""}">${word}${link.echo ? " ◎" : ""}</span>`;
      })
      .join("");
  }

  const tiles = el("board").children;
  for (let index = 0; index < tiles.length; index++) {
    const tile = tiles[index];
    const letter = game.board[index];
    tile.innerHTML = `${letter}<small>${letterScore(letter)}</small>`;
    tile.classList.toggle("selected", game.selection.includes(index));
    tile.disabled = game.phase !== "playing";
    tile.setAttribute("aria-label", `Tile ${letter}`);
  }

  const word = currentWord(game);
  el("current-letters").textContent = word || "· · ·";
  const feedback = selectionFeedback(game);
  const feedbackEl = el("current-feedback");
  feedbackEl.textContent = game.message || feedback.text;
  feedbackEl.classList.toggle("bad", Boolean(game.message) || (word.length >= 3 && !feedback.ok));
}

export function flashHint(path) {
  const tiles = el("board").children;
  for (const index of path) {
    tiles[index].classList.remove("hint-flash");
    void tiles[index].offsetWidth;
    tiles[index].classList.add("hint-flash");
  }
}

export function popTiles(indexes) {
  const tiles = el("board").children;
  for (const index of indexes) {
    tiles[index].classList.remove("just-used");
    void tiles[index].offsetWidth;
    tiles[index].classList.add("just-used");
  }
}

export function renderRecords(records, streak) {
  const list = el("leaderboard");
  if (records.length === 0) {
    list.innerHTML = `<li class="none">No finished chains yet — forge your first!</li>`;
  } else {
    list.innerHTML = records
      .map((r) => `<li><b>${r.score}</b> pts · ${r.links} links · ${r.won ? "complete 🎉" : "broke"} · ${r.date}</li>`)
      .join("");
  }
  el("streak-line").textContent =
    streak > 0 ? `🔥 Daily streak: ${streak} day${streak === 1 ? "" : "s"}` : "Play the Daily chain to start a streak.";
}

export function showOverlay({ title, text, stats, mainLabel }) {
  el("overlay-title").textContent = title;
  el("overlay-text").textContent = text;
  el("overlay-stats").innerHTML = stats;
  el("btn-overlay-main").textContent = mainLabel;
  el("overlay").hidden = false;
}

export function hideOverlay() {
  el("overlay").hidden = true;
}
