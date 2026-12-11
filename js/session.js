/* ============================================================
   XO WONDERLAND · Game session controller
   Owns the live round: moves, AI, timer, undo, results.
   ============================================================ */
(function () {
  "use strict";
  const D = window.XOW.Data;
  const S = window.XOW.Store;
  const U = window.XOW.UI;
  const E = window.XOW.Engine;

  const DIFF_LABEL = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const MODE_TITLE = {
    classic: "Classic XO", bestie: "Bestie Battle", ai: "AI Bestie",
    speed: "Speed XO", mega: "Mega XO"
  };

  function altAvatar(base, cat, value) {
    return Object.assign({}, base, { [cat]: value });
  }

  function buildSession(config, questId) {
    const st = S.state;
    const quest = questId ? D.quest(questId) : null;
    const cfg = Object.assign({}, quest ? quest.setup : {}, config || {});
    const mode = cfg.mode || "classic";
    const n = mode === "mega" ? 5 : 3;
    const k = mode === "mega" ? Number(cfg.k) || 4 : 3;
    const profile = st.profile;
    const pairId = st.look.pair;
    const pair = D.pair(pairId);
    const theme = st.look.theme;

    let players = {
      x: { name: profile.name || "You", kind: "human", avatar: profile.avatar },
      o: { name: "Bestie", kind: "human", avatar: altAvatar(profile.avatar, "hairColor", profile.avatar.hairColor === "honey" ? "bubblegum" : "honey") }
    };
    let difficulty = cfg.difficulty || "medium";
    let humanSymbol = cfg.playerSide === "o" ? "o" : "x";
    let ai = false;
    let twoPlayer = true;
    let seconds = Number(cfg.seconds) || 10;

    if (mode === "classic") {
      players.x.name = "Player 1";
      players.o.name = "Player 2";
      players.o.avatar = altAvatar(profile.avatar, "hairColor", "bubblegum");
    } else if (mode === "bestie") {
      players.x.name = (cfg.p1 || "Player 1").slice(0, 16);
      players.o.name = (cfg.p2 || "Bestie").slice(0, 16);
      players.o.avatar = altAvatar(profile.avatar, "hairColor", "bubblegum");
    } else if (mode === "ai") {
      const aiSymbol = humanSymbol === "x" ? "o" : "x";
      players[aiSymbol] = { name: "Bunni", kind: "ai", difficulty };
      players[humanSymbol] = { name: profile.name || "You", kind: "human", avatar: profile.avatar };
      ai = true; twoPlayer = false;
    } else if (mode === "speed") {
      humanSymbol = "x";
      players.x = { name: profile.name || "You", kind: "human", avatar: profile.avatar };
      players.o = { name: "Bunni", kind: "ai", difficulty };
      ai = true; twoPlayer = false;
      seconds = Number(cfg.seconds) || 10;
    } else if (mode === "mega") {
      if (cfg.opponent === "ai") {
        players.o = { name: "Bunni", kind: "ai", difficulty };
        players.x = { name: profile.name || "You", kind: "human", avatar: profile.avatar };
        ai = true; twoPlayer = false;
      } else {
        players.x.name = "Player 1";
        players.o.name = "Player 2";
        players.o.avatar = altAvatar(profile.avatar, "hairColor", "bubblegum");
      }
    }

    if (quest) {
      if (quest.type === "center") {
        players.x.name = profile.name || "You";
        players.o.name = "Bestie";
        players.x.avatar = profile.avatar;
        players.o.avatar = altAvatar(profile.avatar, "hairColor", "bubblegum");
      }
    }

    let title = MODE_TITLE[mode] || "XO";
    let subtitle = "";
    if (mode === "classic") subtitle = "Two players, one device · three in a row";
    if (mode === "bestie") subtitle = `${players.x.name} vs ${players.o.name} · session scoreboard`;
    if (mode === "ai") subtitle = `${DIFF_LABEL[difficulty]} Bunni · you play ${humanSymbol === "x" ? pair.a : pair.b}`;
    if (mode === "speed") subtitle = `${seconds}s per move · ${DIFF_LABEL[difficulty]} Bunni`;
    if (mode === "mega") subtitle = `5×5 board · ${k} in a row${ai ? ` · ${DIFF_LABEL[difficulty]} Bunni` : " · two players"}`;
    if (quest) {
      title = quest.name;
      subtitle = `Challenge quest · ${quest.tag}`;
    }

    return {
      mode, questId: quest ? quest.id : null, quest, n, k,
      theme, pair: pairId, pairData: pair, difficulty, seconds,
      players, humanSymbol, ai, twoPlayer,
      board: E.makeBoard(n), turn: "x", moves: [],
      status: "playing", winner: null, winningLine: null,
      scores: { x: 0, o: 0, d: 0 },
      round: 1,
      startedAt: Date.now(),
      xFirstMove: null,
      aiThinking: false,
      aiTimer: null,
      timerId: null,
      hintsLeft: quest ? 2 : null,
      hintCount: 0,
      recorded: false,
      locked: false,
      title, subtitle,
      lastAiQuote: 0
    };
  }

  const Session = {
    active: null,

    /* ---------- lifecycle ---------- */
    start(config, questId) {
      if (this.active) this.destroy();
      this.active = buildSession(config, questId);
      if (questId) S.startChallengeRun(questId);
      window.XOW.App.go("game");
      this.mount();
    },

    mount() {
      const s = this.active;
      if (!s) return;
      this.boardEl = document.querySelector("[data-board-grid]");
      if (!this.boardEl) return;
      this.shellEl = document.querySelector("[data-board-shell]");
      this.overlayEl = document.querySelector("[data-result-overlay]");
      this.turnBar = document.querySelector("[data-turn-bar]");
      this.timerEl = document.querySelector("[data-timer]");
      this.timerFill = document.querySelector(".timer-fill");
      this.timerCount = document.querySelector("[data-timer-count]");
      this.undoBtn = document.querySelector('[data-ctrl="undo"]');
      this.hintBtn = document.querySelector('[data-ctrl="hint"]');

      this.paintAll(false);
      this.syncScores();
      this.syncTurn();
      this.bindKeyboard();
      this.bindResize();

      if (s.quest) {
        U.say(`Quest time! ${s.quest.name}. ${D.line("quest")}`, "cheer", { holdMs: 5000 });
      } else if (s.mode === "speed") {
        U.say("Speed round! Quick little moves, bestie. I'll keep the clock.", "wink", { holdMs: 4500 });
      } else if (s.difficulty === "hard" && s.ai) {
        U.say(D.line("hard"), "think", { holdMs: 4500 });
      } else if (s.mode === "ai") {
        U.say(`I'm playing on ${DIFF_LABEL[s.difficulty]} today. Let's have fun! 🐰`, "happy", { holdMs: 4500 });
      } else if (s.mode === "mega") {
        U.say(`Mega board! ${s.k} in a row to win. Big sparkle energy.`, "cheer", { holdMs: 4500 });
      } else {
        U.say(D.line("greet"), "happy", { holdMs: 4000 });
      }

      this.startTimer();
      if (s.players[s.turn].kind === "ai") this.scheduleAI(650);
      this.syncControls();
    },

    destroy() {
      const s = this.active;
      if (!s) return;
      this.stopTimer();
      if (s.aiTimer) clearTimeout(s.aiTimer);
      if (this._resize) window.removeEventListener("resize", this._resize);
      this._resize = null;
      this.active = null;
      this.boardEl = null;
      this.shellEl = null;
      this.overlayEl = null;
      this.turnBar = null;
    },

    /* ---------- rendering ---------- */
    markName(player) {
      const s = this.active;
      const name = s.players[player].name;
      return `${name}'s mark`;
    },

    paintCell(i, animate) {
      const s = this.active;
      if (!this.boardEl) return;
      const cell = this.boardEl.children[i];
      if (!cell) return;
      const player = s.board[i];
      const pair = s.pairData;
      const row = Math.floor(i / s.n) + 1;
      const col = (i % s.n) + 1;
      if (!player) {
        cell.innerHTML = "";
        cell.classList.remove("taken", "win");
        cell.disabled = s.status !== "playing";
        cell.setAttribute("aria-label", `Row ${row}, column ${col}, empty`);
        return;
      }
      const glyph = player === "x" ? pair.a : pair.b;
      const emoji = pair.kind === "emoji";
      cell.innerHTML = `<span class="mark mark-${player} ${emoji ? "emoji" : ""}" style="${animate === false ? "animation:none" : ""}">${glyph}</span>
        ${animate === false ? "" : `<span class="mark-spark s1" aria-hidden="true">✦</span><span class="mark-spark s2" aria-hidden="true">♥</span>`}`;
      cell.classList.add("taken");
      cell.disabled = true;
      cell.setAttribute("aria-label", `Row ${row}, column ${col}, ${s.players[player].name}'s mark`);
    },

    paintAll(animate) {
      const s = this.active;
      if (!this.boardEl) return;
      for (let i = 0; i < s.board.length; i++) this.paintCell(i, animate && !!s.board[i]);
    },

    syncScores() {
      const s = this.active;
      if (!s) return;
      document.querySelectorAll("[data-score-x]").forEach((el) => { el.textContent = s.scores.x; });
      document.querySelectorAll("[data-score-o]").forEach((el) => { el.textContent = s.scores.o; });
      document.querySelectorAll('[data-score="x"]').forEach((el) => { el.textContent = s.scores.x; });
      document.querySelectorAll('[data-score="o"]').forEach((el) => { el.textContent = s.scores.o; });
      document.querySelectorAll("[data-round-chip]").forEach((el) => { el.textContent = `Round ${s.round}`; });
      document.querySelectorAll("[data-round-label]").forEach((el) => { el.textContent = s.round; });
    },

    syncTurn() {
      const s = this.active;
      if (!s || !this.turnBar) return;
      const current = s.players[s.turn];
      const pair = s.pairData;
      const glyph = s.turn === "x" ? pair.a : pair.b;
      const thinking = current.kind === "ai" && s.aiThinking;
      const humanTurn = current.kind === "human";

      this.turnBar.classList.toggle("thinking", thinking);
      this.turnBar.classList.remove("urgent");
      const text = this.turnBar.querySelector("[data-turn-text]");
      if (text) {
        if (s.status !== "playing") {
          text.innerHTML = s.status === "won" ? `Round complete — <b>${U.escapeHTML(s.players[s.winner].name)}</b> wins!` : "Round complete — a perfect draw!";
        } else if (thinking) {
          text.innerHTML = `<b>Bunni</b> is thinking<span aria-hidden="true">…</span>`;
        } else if (s.mode === "speed" && humanTurn) {
          text.innerHTML = `Quick! <b>${U.escapeHTML(current.name)}</b>'s turn ${glyph}`;
        } else if (s.ai) {
          text.innerHTML = humanTurn ? `Your turn, bestie — place your ${glyph}` : `<b>Bunni</b>'s turn ${glyph}`;
        } else {
          text.innerHTML = `<b>${U.escapeHTML(current.name)}</b>'s turn — place your ${glyph}`;
        }
      }
      document.querySelectorAll("[data-player-chip]").forEach((el) => {
        el.classList.toggle("active", s.status === "playing" && el.dataset.playerChip === s.turn);
      });

      // timer visibility
      if (this.timerEl) {
        const show = s.mode === "speed" && s.status === "playing" && humanTurn && !thinking;
        this.timerEl.hidden = !show;
      }
      if (s.status !== "playing") this.stopTimer();
      else if (humanTurn && !thinking) this.startTimer();
      else this.stopTimer();

      this.syncControls();
    },

    syncControls() {
      const s = this.active;
      if (!s) return;
      if (this.undoBtn) {
        const canUndo = s.status === "playing" && s.moves.length > 0 && s.mode !== "speed" && !s.quest;
        this.undoBtn.disabled = !canUndo;
        this.undoBtn.title = s.quest ? "Undo is off in quests — keep it fair!" : s.mode === "speed" ? "No rewinds in Speed XO!" : "";
      }
      if (this.hintBtn) {
        const current = s.players[s.turn];
        const hintBlocked = s.status !== "playing" || current.kind === "ai" || (s.hintsLeft !== null && s.hintsLeft <= 0);
        this.hintBtn.disabled = hintBlocked;
        const label = this.hintBtn.querySelector("span");
        if (label) label.textContent = s.hintsLeft === null ? "Hint" : `Hint (${s.hintsLeft})`;
      }
    },

    /* ---------- turn flow ---------- */
    other(player) { return player === "x" ? "o" : "x"; },

    move(index, opts) {
      const s = this.active;
      const options = opts || {};
      if (!s || s.status !== "playing") return;
      if (index == null || index < 0 || index >= s.board.length) return;
      if (s.board[index]) return;
      if (s.players[s.turn].kind === "ai" && !options.ai) return;
      if (s.locked) return;

      const player = s.turn;
      const cell = this.boardEl && this.boardEl.children[index];
      s.board[index] = player;
      s.moves.push({ index, player });
      s.locked = true;

      if (player === "x" && s.xFirstMove === null) s.xFirstMove = index;
      this.paintCell(index, true);
      U.SFX.place();
      U.haptic(10);

      const winLine = E.winAt(s.board, s.n, s.k, index);
      if (winLine) {
        s.locked = false;
        this.finish("won", player, winLine);
        return;
      }
      if (E.isFull(s.board)) {
        s.locked = false;
        this.finish("draw", null, null);
        return;
      }

      s.turn = this.other(player);
      s.locked = false;
      this.syncTurn();
      this.syncControls();

      if (this.boardEl) {
        const focused = document.activeElement;
        if (focused && focused.classList && focused.classList.contains("cell")) {
          const nextOpen = s.board.findIndex((c) => !c);
          if (nextOpen >= 0) this.focusCell(nextOpen);
        }
      }

      if (s.players[s.turn].kind === "ai") {
        this.scheduleAI(options.fromTimeout ? 480 : 520 + Math.random() * 380);
      }
    },

    scheduleAI(delay) {
      const s = this.active;
      if (!s || s.status !== "playing") return;
      if (s.players[s.turn].kind !== "ai") return;
      if (s.aiThinking) return;
      s.aiThinking = true;
      this.syncTurn();
      U.react.think();
      if (s.aiTimer) clearTimeout(s.aiTimer);
      s.aiTimer = setTimeout(() => {
        if (!this.active || this.active !== s || s.status !== "playing") return;
        if (s.players[s.turn].kind !== "ai") return;
        const aiSymbol = s.turn;
        const humanSymbol = this.other(aiSymbol);
        let idx = -1;
        try {
          idx = E.chooseMove(s.board, s.n, s.k, aiSymbol, humanSymbol, s.difficulty || "medium");
        } catch (err) {
          idx = E.randomMove(s.board);
        }
        if (idx < 0) { s.aiThinking = false; return; }
        s.aiThinking = false;
        s.aiTimer = null;
        this.syncTurn();
        this.move(idx, { ai: true });
        if (Math.random() < 0.28 && s.status === "playing") {
          U.say(D.line("aiMove"), "happy", { holdMs: 2800 });
        }
      }, Math.max(260, delay || 500));
    },

    focusCell(index) {
      if (!this.boardEl) return;
      const cells = this.boardEl.children;
      if (!cells[index]) return;
      for (let i = 0; i < cells.length; i++) cells[i].tabIndex = i === index ? 0 : -1;
      try { cells[index].focus({ preventScroll: true }); } catch (err) { cells[index].focus(); }
    },

    bindKeyboard() {
      if (!this.boardEl) return;
      this.boardEl.addEventListener("keydown", (e) => {
        const s = this.active;
        if (!s) return;
        const cell = e.target.closest(".cell");
        if (!cell) return;
        const idx = Number(cell.dataset.cell);
        const row = Math.floor(idx / s.n);
        const col = idx % s.n;
        let next = null;
        if (e.key === "ArrowRight") next = row * s.n + Math.min(s.n - 1, col + 1);
        else if (e.key === "ArrowLeft") next = row * s.n + Math.max(0, col - 1);
        else if (e.key === "ArrowDown") next = Math.min(s.n - 1, row + 1) * s.n + col;
        else if (e.key === "ArrowUp") next = Math.max(0, row - 1) * s.n + col;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = s.board.length - 1;
        if (next !== null) {
          e.preventDefault();
          this.focusCell(next);
        }
      });

      this.boardEl.addEventListener("click", (e) => {
        const cell = e.target.closest(".cell");
        if (!cell) return;
        this.move(Number(cell.dataset.cell));
      });
    },

    bindResize() {
      if (this._resize) window.removeEventListener("resize", this._resize);
      this._resize = () => {
        if (this.active && this.active.winningLine) this.drawWinLine();
      };
      window.addEventListener("resize", this._resize);
    },

    /* ---------- timer ---------- */
    startTimer() {
      const s = this.active;
      if (!s || s.mode !== "speed" || s.status !== "playing") return;
      const current = s.players[s.turn];
      if (!current || current.kind !== "human" || s.aiThinking) return;
      if (s.timerId) return;
      const total = s.seconds * 1000;
      let remaining = total;
      let lastWhole = Math.ceil(remaining / 1000);
      this.updateTimerUI(1);
      s.timerId = setInterval(() => {
        if (!this.active || this.active !== s || s.status !== "playing") {
          this.stopTimer();
          return;
        }
        remaining -= 100;
        this.updateTimerUI(Math.max(0, remaining / total));
        const whole = Math.ceil(Math.max(0, remaining) / 1000);
        if (whole !== lastWhole) {
          lastWhole = whole;
          if (whole <= 3 && whole > 0) U.SFX.tick();
        }
        if (remaining <= 0) {
          this.stopTimer();
          this.timeoutMove();
        }
      }, 100);
    },

    updateTimerUI(ratio) {
      if (this.timerCount) {
        this.timerCount.textContent = Math.max(0, Math.ceil(ratio * (this.active ? this.active.seconds : 10)));
      }
      if (this.timerFill) {
        const circumference = 2 * Math.PI * 15;
        this.timerFill.style.strokeDashoffset = String(circumference * (1 - ratio));
      }
      if (this.timerEl) this.timerEl.classList.toggle("low", ratio <= 0.3);
      if (this.turnBar) this.turnBar.classList.toggle("urgent", ratio <= 0.3);
    },

    stopTimer() {
      const s = this.active;
      if (s && s.timerId) {
        clearInterval(s.timerId);
        s.timerId = null;
      }
      if (this.timerEl) this.timerEl.classList.remove("low");
      if (this.turnBar) this.turnBar.classList.remove("urgent");
    },

    timeoutMove() {
      const s = this.active;
      if (!s || s.status !== "playing") return;
      if (s.mode !== "speed") return;
      const idx = E.randomMove(s.board);
      if (idx < 0) return;
      U.SFX.swoosh();
      U.toast({ icon: "⏱️", title: "Time's up!", msg: "Bunni placed a move for you this time.", duration: 3200 });
      U.say(D.line("timeout"), "wink", { holdMs: 3500 });
      this.move(idx, { auto: true, fromTimeout: true });
    },

    /* ---------- undo & hint ---------- */
    undo() {
      const s = this.active;
      if (!s || s.status !== "playing") {
        U.toast({ icon: "🌸", title: "The round is already wrapped", msg: "Start a rematch to play again.", duration: 2600 });
        return;
      }
      if (s.quest) {
        U.toast({ icon: "🎀", title: "No undo in quests", msg: "Quests stay fair and shiny. You've got this!", duration: 3000 });
        return;
      }
      if (s.mode === "speed") {
        U.toast({ icon: "⏱️", title: "No time to rewind!", msg: "Speed XO keeps every move.", duration: 2600 });
        return;
      }
      if (!s.moves.length) return;
      if (s.aiThinking) {
        s.aiThinking = false;
        if (s.aiTimer) clearTimeout(s.aiTimer);
        s.aiTimer = null;
        this.syncTurn();
      }
      // remove the last human move, and an AI response if needed
      const last = s.moves[s.moves.length - 1];
      const remove = (entry) => {
        s.board[entry.index] = null;
        this.paintCell(entry.index, false);
      };
      if (last.player !== s.turn && s.moves.length >= 2 && s.players[last.player].kind === "ai") {
        remove(s.moves.pop());
        const prev = s.moves[s.moves.length - 1];
        if (prev) remove(s.moves.pop());
      } else {
        remove(s.moves.pop());
      }
      s.turn = s.moves.length ? this.other(s.moves[s.moves.length - 1].player) : "x";
      // if it is now the AI's turn after an undo, hand it back to the human
      if (s.players[s.turn].kind === "ai") s.turn = this.other(s.turn);
      s.xFirstMove = null;
      const firstX = s.moves.find((m) => m.player === "x");
      if (firstX) s.xFirstMove = firstX.index;
      U.SFX.swoosh();
      U.say(D.line("undo"), "wink", { holdMs: 2800 });
      this.syncTurn();
      this.syncScores();
      this.syncControls();
      const open = s.board.findIndex((c) => !c);
      if (open >= 0) this.focusCell(open);
      this.startTimer();
    },

    hint() {
      const s = this.active;
      if (!s || s.status !== "playing") return;
      if (s.players[s.turn].kind === "ai") return;
      if (s.hintsLeft !== null && s.hintsLeft <= 0) {
        U.toast({ icon: "💭", title: "Hints used up", msg: "Two hints per quest round — trust your sparkle!", duration: 3000 });
        return;
      }
      const move = E.hintMove(s.board, s.n, s.k, s.turn, this.other(s.turn));
      if (move < 0) return;
      if (s.hintsLeft !== null) s.hintsLeft -= 1;
      s.hintCount += 1;
      const cell = this.boardEl && this.boardEl.children[move];
      if (cell) {
        cell.classList.add("hint");
        setTimeout(() => cell.classList.remove("hint"), 2600);
      }
      U.SFX.coin();
      U.say(D.line("hint"), "wink", { holdMs: 3200 });
      U.announce("Hint highlighted on the board.");
      this.syncControls();
    },

    /* ---------- results ---------- */
    finish(status, winner, line) {
      const s = this.active;
      if (!s || s.recorded) return;
      s.status = status;
      s.winner = winner;
      s.winningLine = line ? line.slice() : null;
      s.recorded = true;
      s.locked = true;
      this.stopTimer();
      if (s.aiTimer) clearTimeout(s.aiTimer);
      s.aiTimer = null;
      s.aiThinking = false;

      // The final mark locks the whole board, not just filled cells.
      if (this.boardEl) {
        Array.from(this.boardEl.children).forEach((cell) => {
          cell.disabled = true;
          cell.classList.remove("hint");
        });
      }

      if (status === "won") {
        s.scores[winner] += 1;
        if (line) {
          line.forEach((idx) => {
            const cell = this.boardEl && this.boardEl.children[idx];
            if (cell) {
              cell.classList.add("win");
              cell.disabled = true;
            }
          });
          requestAnimationFrame(() => this.drawWinLine());
        }
      } else {
        s.scores.d += 1;
      }
      this.syncScores();
      this.syncTurn();
      this.syncControls();

      const humanSymbol = s.ai ? s.humanSymbol : "x";
      const result = status === "draw" ? "draw" : winner === humanSymbol ? "win" : "loss";
      const opponent = s.players[this.other(humanSymbol)].name;
      const loserSymbol = winner ? this.other(winner) : null;
      const loserMarks = loserSymbol ? s.board.filter((c) => c === loserSymbol).length : 0;
      const duration = Date.now() - s.startedAt;
      const score = `${s.scores.x}–${s.scores.o}`;
      const localMatch = !s.ai && !s.quest;

      // celebration + sound (both local players get the confetti)
      if (result === "win" || (localMatch && status === "won")) {
        U.launchConfetti(S.state.look.effect, 130);
        U.SFX.win();
        U.haptic([16, 40, 24]);
        U.react.win();
      } else if (result === "draw") {
        U.softRain(26);
        U.SFX.draw();
        U.react.draw();
      } else {
        U.softRain(10);
        U.SFX.lose();
        U.haptic(20);
        U.react.lose();
      }

      const achievementsBefore = new Set(Object.keys(S.state.achievements));
      const rec = S.recordMatch({
        mode: s.mode,
        result,
        opponent: s.ai ? `Bunni · ${DIFF_LABEL[s.difficulty] || "Medium"}` : opponent,
        score,
        duration,
        moves: s.moves.length,
        perfect: result === "win" && loserMarks <= 2,
        ai: s.ai,
        difficulty: s.difficulty,
        megaK: s.k,
        centerFirst: s.xFirstMove === E.centerIndex(s.n)
      });
      const newAch = (rec.achievements || []).filter((a) => !achievementsBefore.has(a.id));

      let questResult = null;
      if (s.quest) {
        questResult = S.evaluateChallenge({
          result,
          duration,
          megaK: s.k,
          centerFirst: s.xFirstMove === E.centerIndex(s.n)
        });
      }

      // A quest can unlock achievements too (for example Quest Starter).
      const questAch = (questResult && questResult.achievements) || [];
      const freshAch = newAch.concat(questAch.filter((a) => !newAch.some((seen) => seen.id === a.id)));

      U.refreshStars(true);
      U.refreshAvatarChrome();
      freshAch.forEach((a, i) => {
        setTimeout(() => {
          U.SFX.unlock();
          U.toast({ icon: a.icon, title: `Badge unlocked: ${a.name}`, msg: `+${a.reward} stars · ${a.desc}`, gold: true, duration: 5200 });
        }, 700 + i * 420);
      });
      if (questResult) this.syncQuestProgress(questResult);

      const anyDaily = S.state.daily.ids.some((id) => {
        const p = S.dailyProgress(id);
        return p.complete && !p.claimed;
      });
      if (anyDaily) {
        setTimeout(() => {
          U.toast({ icon: "🗓️", title: "Daily quest ready!", msg: "You can claim a star reward in Challenges.", duration: 4200 });
        }, 1500);
      }

      this.showResult(result, { stars: rec.stars, questResult, newAch: freshAch, achievementsFromStore: rec.achievements });
      U.announce(`Round over. ${status === "draw" ? "It's a draw." : `${s.players[winner].name} wins.`} You earned ${rec.stars} stars.`);

      if (questResult && questResult.earned) {
        setTimeout(() => {
          U.SFX.unlock();
          U.launchConfetti("starburst", 80);
          U.modal({
            title: "Quest complete!",
            sub: questResult.quest.name,
            icon: questResult.quest.icon,
            body: `<div style="text-align:center;display:grid;gap:12px;justify-items:center">
              <div style="width:100px" data-mascot-art>${U.mascotSVG("celebrate")}</div>
              <p class="small muted">${questResult.alreadyDone ? "You already collected this quest's ribbon — replaying is just for joy." : `You collected the ${questResult.quest.name} ribbon and earned <strong>${questResult.reward} stars</strong>!`}</p>
            </div>`,
            actions: [
              { label: "Back to quests", variant: "primary", onClick: () => window.XOW.App.go("challenges") },
              { label: "Keep playing", variant: "soft", onClick: () => { this.hideResult(); this.rematch(); } }
            ]
          });
          U.refreshStars(true);
        }, 1000);
      }
    },

    showResult(result, info) {
      const s = this.active;
      if (!s || !this.overlayEl) return;
      const winnerName = s.winner ? s.players[s.winner].name : "";
      const humanName = s.players[s.ai ? s.humanSymbol : "x"].name;
      let emojis, title, sub;
      if (result === "win") {
        emojis = "🎀 ✨ 🏆";
        title = s.ai ? "You out-sparkled Bunni!" : (s.quest ? "Quest sparkle!" : `${winnerName} takes the ribbon!`);
        sub = s.quest ? "Objective complete. Look at you go!" : `${winnerName} takes the round. Absolutely radiant.`;
      } else if (result === "draw") {
        emojis = "🫶 ☁️ ✨";
        title = "Perfectly matched!";
        sub = "Nobody lost and everybody sparkled. A very sweet draw.";
      } else if (!s.ai && !s.quest) {
        // Local two-player round: never tell the room that "you" lost.
        emojis = "🎀 ✨ 👑";
        title = `${winnerName} takes the ribbon!`;
        sub = "A lovely local match. Rematch for the tie-breaker?";
      } else {
        emojis = "🌷 💗 ☁️";
        title = "So close, bestie!";
        sub = `${winnerName} got this one. Rematch energy? Bunni believes in you.`;
      }
      const questLine = info.questResult && info.questResult.earned
        ? `<div class="chip mint" style="margin:4px auto 0">${info.questResult.quest.icon} ${info.questResult.alreadyDone ? "quest ribbon replayed" : `quest complete · +${info.questResult.reward} ★`}</div>`
        : "";
      this.overlayEl.innerHTML = `<div class="result-card" role="dialog" aria-modal="false" aria-labelledby="result-title">
        <button type="button" class="result-close" data-action="game:close-result" aria-label="View the final board">✕</button>
        <p class="result-emojis" aria-hidden="true">${emojis}</p>
        <h2 class="result-title" id="result-title">${U.escapeHTML(title)}</h2>
        <p class="result-sub">${U.escapeHTML(sub)}</p>
        <div class="result-score">${U.escapeHTML(s.players.x.name)} <span aria-hidden="true">${s.pairData.a}</span> ${s.scores.x} <span aria-hidden="true" style="opacity:.5">·</span> ${s.scores.o} <span aria-hidden="true">${s.pairData.b}</span> ${U.escapeHTML(s.players.o.name)}</div>
        <div class="result-stars">★ +${info.stars} stars</div>
        ${questLine}
        <div class="result-actions">
          <button type="button" class="btn btn-primary" data-action="game:rematch">Rematch ♡</button>
          <button type="button" class="btn btn-soft" data-action="game:quit">Other games</button>
          <button type="button" class="btn btn-ghost btn-wide" data-action="nav:home">Home</button>
        </div>
      </div>`;
      this.overlayEl.classList.remove("hidden");
      // focus the rematch button for quick keyboard play
      setTimeout(() => {
        const b = this.overlayEl && this.overlayEl.querySelector("[data-action='game:rematch']");
        if (b) b.focus({ preventScroll: true });
      }, 60);
    },

    hideResult() {
      if (this.overlayEl) this.overlayEl.classList.add("hidden");
    },

    syncQuestProgress(info) {
      if (!info) return;
      const wrap = document.querySelector("[data-quest-progress]");
      if (!wrap) return;
      const target = Math.max(1, Number(info.target) || Number(wrap.dataset.questTarget) || 1);
      const value = Math.min(target, Math.max(0, Number(info.progress) || 0));
      const pct = Math.round((value / target) * 100);
      const bar = wrap.querySelector(".progress");
      if (bar) {
        bar.setAttribute("aria-valuenow", String(pct));
        const fill = bar.querySelector("span");
        if (fill) fill.style.setProperty("--value", `${pct}%`);
      }
      const count = wrap.querySelector("[data-quest-progress-count]");
      if (count) count.textContent = `${value}/${target}`;
    },

    drawWinLine() {
      const s = this.active;
      if (!s || !s.winningLine || !this.boardEl || !this.shellEl) return;
      const svg = document.querySelector("[data-win-line]");
      if (!svg) return;
      const shellRect = this.shellEl.getBoundingClientRect();
      const cells = this.boardEl.children;
      const line = s.winningLine;
      const a = cells[line[0]].getBoundingClientRect();
      const b = cells[line[line.length - 1]].getBoundingClientRect();
      const x1 = a.left + a.width / 2 - shellRect.left;
      const y1 = a.top + a.height / 2 - shellRect.top;
      const x2 = b.left + b.width / 2 - shellRect.left;
      const y2 = b.top + b.height / 2 - shellRect.top;
      svg.setAttribute("viewBox", `0 0 ${shellRect.width} ${shellRect.height}`);
      svg.setAttribute("width", String(shellRect.width));
      svg.setAttribute("height", String(shellRect.height));
      svg.innerHTML = `<line class="glowline" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" pathLength="1"/>
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" pathLength="1"/>`;
    },

    /* ---------- round management ---------- */
    resetRound(newRound) {
      const s = this.active;
      if (!s) return;
      if (s.aiTimer) clearTimeout(s.aiTimer);
      s.aiTimer = null;
      this.stopTimer();
      s.board = E.makeBoard(s.n);
      s.moves = [];
      s.turn = "x";
      s.status = "playing";
      s.winner = null;
      s.winningLine = null;
      s.recorded = false;
      s.locked = false;
      s.aiThinking = false;
      s.xFirstMove = null;
      s.startedAt = Date.now();
      s.hintsLeft = s.quest ? 2 : null;
      s.hintCount = 0;
      if (newRound) s.round += 1;
      if (this.overlayEl) {
        this.overlayEl.classList.add("hidden");
        this.overlayEl.innerHTML = "";
      }
      const svg = document.querySelector("[data-win-line]");
      if (svg) svg.innerHTML = "";
      if (this.boardEl) {
        for (let i = 0; i < this.boardEl.children.length; i++) {
          const cell = this.boardEl.children[i];
          cell.disabled = false;
          cell.classList.remove("win", "hint", "taken");
        }
        for (let i = 0; i < this.boardEl.children.length; i++) this.boardEl.children[i].tabIndex = i === 0 ? 0 : -1;
      }
      this.paintAll(false);
      this.syncScores();
      this.syncTurn();
      this.syncControls();
      U.SFX.tap();
      U.say(newRound ? `Round ${s.round}! Fresh board, fresh sparkle. 🎀` : "Clean slate! Let's sparkle.", "happy", { holdMs: 3500 });
      this.startTimer();
      if (s.players[s.turn].kind === "ai") this.scheduleAI(700);
      U.announce(`Round ${s.round} started.`);
    },

    rematch() {
      if (!this.active) return;
      this.resetRound(true);
    },

    restart() {
      if (!this.active) return;
      this.resetRound(false);
      U.toast({ icon: "🔄", title: "Board refreshed", msg: "Scores stay exactly as they are.", duration: 2400 });
    },

    leave() {
      this.destroy();
    }
  };

  window.XOW.Session = Session;
})();
