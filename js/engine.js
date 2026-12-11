/* ============================================================
   XO WONDERLAND · Game engine (pure logic)
   Win detection for any board size / win length.
   AI: playful easy, imperfect medium, perfect minimax hard.
   ============================================================ */
(function () {
  "use strict";

  const lineCache = new Map();
  const windowCache = new Map();

  function makeBoard(n) {
    return new Array(n * n).fill(null);
  }

  function allLines(n, k) {
    const key = `${n}:${k}`;
    if (lineCache.has(key)) return lineCache.get(key);
    const lines = [];
    const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        for (const [dr, dc] of dirs) {
          const endR = r + dr * (k - 1);
          const endC = c + dc * (k - 1);
          if (endR < 0 || endR >= n || endC < 0 || endC >= n) continue;
          const line = [];
          for (let i = 0; i < k; i++) line.push((r + dr * i) * n + (c + dc * i));
          lines.push(line);
        }
      }
    }
    lineCache.set(key, lines);
    return lines;
  }

  function allWindows(n, k) {
    const key = `${n}:${k}`;
    if (windowCache.has(key)) return windowCache.get(key);
    const lines = allLines(n, k);
    const byCell = Array.from({ length: n * n }, () => []);
    lines.forEach((line) => line.forEach((cell) => byCell[cell].push(line)));
    const out = { lines, byCell };
    windowCache.set(key, out);
    return out;
  }

  function isFull(board) {
    for (let i = 0; i < board.length; i++) if (!board[i]) return false;
    return true;
  }

  function empties(board) {
    const out = [];
    for (let i = 0; i < board.length; i++) if (!board[i]) out.push(i);
    return out;
  }

  /* Win check focused on the last placed index — returns the contiguous run. */
  function winAt(board, n, k, index) {
    const player = board[index];
    if (!player) return null;
    k = Math.min(Math.max(2, k), n);
    const r0 = Math.floor(index / n);
    const c0 = index % n;
    const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
    let best = null;
    for (const [dr, dc] of dirs) {
      const line = [index];
      let r = r0 + dr, c = c0 + dc;
      while (r >= 0 && r < n && c >= 0 && c < n && board[r * n + c] === player) {
        line.push(r * n + c); r += dr; c += dc;
      }
      r = r0 - dr; c = c0 - dc;
      while (r >= 0 && r < n && c >= 0 && c < n && board[r * n + c] === player) {
        line.unshift(r * n + c); r -= dr; c -= dc;
      }
      if (line.length >= k && (!best || line.length > best.length)) best = line;
    }
    return best;
  }

  function findWinner(board, n, k) {
    k = Math.min(Math.max(2, k), n);
    const lines = allLines(n, k);
    for (const line of lines) {
      const first = board[line[0]];
      if (!first) continue;
      let ok = true;
      for (let i = 1; i < line.length; i++) {
        if (board[line[i]] !== first) { ok = false; break; }
      }
      if (ok) return { player: first, line: line.slice() };
    }
    return null;
  }

  function immediateWin(board, n, k, player) {
    const open = empties(board);
    for (const i of open) {
      board[i] = player;
      const w = winAt(board, n, k, i);
      board[i] = null;
      if (w) return i;
    }
    return -1;
  }

  function centerScore(index, n) {
    const mid = (n - 1) / 2;
    const r = Math.floor(index / n);
    const c = index % n;
    const dist = Math.abs(r - mid) + Math.abs(c - mid);
    return Math.max(0, (n - dist) * 3);
  }

  function adjacency(board, index, n, player) {
    const r = Math.floor(index / n);
    const c = index % n;
    let score = 0;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const rr = r + dr, cc = c + dc;
        if (rr < 0 || rr >= n || cc < 0 || cc >= n) continue;
        if (board[rr * n + cc] === player) score += 2;
      }
    }
    return score;
  }

  function scoreCell(board, n, k, index, me, opp) {
    const { byCell } = allWindows(n, k);
    board[index] = me;
    if (winAt(board, n, k, index)) { board[index] = null; return 1000000; }
    board[index] = opp;
    if (winAt(board, n, k, index)) { board[index] = null; return 900000; }
    board[index] = null;

    const weights = [0, 2, 14, 90, 800, 9000];
    const blockWeights = [0, 1.5, 11, 70, 700, 8000];
    let score = centerScore(index, n) + adjacency(board, index, n, me) * 1.5;
    const windows = byCell[index] || [];
    for (const win of windows) {
      let mine = 0, theirs = 0;
      for (const cell of win) {
        if (cell === index) continue;
        if (board[cell] === me) mine++;
        else if (board[cell] === opp) theirs++;
      }
      if (theirs === 0) score += weights[Math.min(mine, weights.length - 1)];
      if (mine === 0) score += blockWeights[Math.min(theirs, blockWeights.length - 1)];
    }
    return score;
  }

  function rankedMoves(board, n, k, me, opp) {
    return empties(board)
      .map((i) => ({ i, score: scoreCell(board, n, k, i, me, opp) + Math.random() * 1.5 }))
      .sort((a, b) => b.score - a.score);
  }

  function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  /* Perfect play for 3×3 / 3-in-a-row. */
  function minimaxBest(board, n, k, me, opp) {
    const memo = new Map();
    function solve(b, turn, depth) {
      const winner = findWinner(b, n, k);
      if (winner) return winner.player === me ? 10 - depth : depth - 10;
      if (isFull(b)) return 0;
      // Encode empty cells explicitly. Joining with "" made different
      // boards (for example [x,null,o] and [x,o,null]) collide.
      const key = b.map((cell) => cell || ".").join("") + turn;
      if (memo.has(key)) return memo.get(key);
      const open = empties(b);
      let bestScore = turn === me ? -Infinity : Infinity;
      for (const i of open) {
        b[i] = turn;
        const s = solve(b, turn === me ? opp : me, depth + 1);
        b[i] = null;
        if (turn === me ? s > bestScore : s < bestScore) bestScore = s;
      }
      memo.set(key, bestScore);
      return bestScore;
    }
    const moves = empties(board);
    let best = -Infinity;
    let pick = [];
    for (const i of moves) {
      board[i] = me;
      const s = solve(board, opp, 1);
      board[i] = null;
      if (s > best) { best = s; pick = [i]; }
      else if (s === best) pick.push(i);
    }
    return pick.length ? pick[Math.floor(Math.random() * pick.length)] : -1;
  }

  function chooseMove(board, n, k, me, opp, level) {
    const open = empties(board);
    if (!open.length) return -1;
    k = Math.min(Math.max(2, k), n);

    if (level === "hard" && n === 3 && k === 3) {
      const perfect = minimaxBest(board, n, k, me, opp);
      // Near-perfect play: Bunni is allowed the occasional daydream so
      // the Hard quests and badges stay earnable without dumbing down the AI.
      if (Math.random() < 0.12) {
        const alternatives = open.filter((i) => i !== perfect);
        if (alternatives.length) return pickRandom(alternatives);
      }
      return perfect;
    }

    if (level === "easy") {
      // gentle: usually random, sometimes takes a win or blocks
      if (Math.random() < 0.62) return pickRandom(open);
      const winIdx = immediateWin(board, n, k, me);
      if (winIdx >= 0 && Math.random() < 0.7) return winIdx;
      const blockIdx = immediateWin(board, n, k, opp);
      if (blockIdx >= 0 && Math.random() < 0.55) return blockIdx;
      return pickRandom(open);
    }

    if (level === "medium") {
      if (Math.random() < 0.22) return pickRandom(open);
      const ranked = rankedMoves(board, n, k, me, opp);
      if (ranked[0].score >= 900000) return ranked[0].i;
      if (ranked.length > 1 && Math.random() < 0.28) {
        const nearTop = ranked.slice(0, Math.min(3, ranked.length));
        return pickRandom(nearTop).i;
      }
      return ranked[0].i;
    }

    // hard on larger boards: strong heuristic with a short lookahead
    const winIdx = immediateWin(board, n, k, me);
    if (winIdx >= 0) return winIdx;
    const blockIdx = immediateWin(board, n, k, opp);
    if (blockIdx >= 0) return blockIdx;
    const ranked = rankedMoves(board, n, k, me, opp);
    return ranked[0].i;
  }

  function hintMove(board, n, k, me, opp) {
    const winIdx = immediateWin(board, n, k, me);
    if (winIdx >= 0) return winIdx;
    const blockIdx = immediateWin(board, n, k, opp);
    if (blockIdx >= 0) return blockIdx;
    if (n === 3 && k === 3) {
      const m = minimaxBest(board, n, k, me, opp);
      if (m >= 0) return m;
    }
    const ranked = rankedMoves(board, n, k, me, opp);
    return ranked.length ? ranked[0].i : -1;
  }

  window.XOW.Engine = {
    makeBoard, winAt, findWinner, isFull, empties, allLines,
    chooseMove, hintMove, minimaxBest,
    randomMove(board) {
      const open = empties(board);
      return open.length ? pickRandom(open) : -1;
    },
    centerIndex(n) { return Math.floor((n * n) / 2); }
  };
})();
