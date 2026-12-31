/* Game 5: الشطرنج المحلي (Local 2-Player Chess) — Full Legal Rules Engine, Fullscreen Board & Café Table Mode */
window.LammaGames = window.LammaGames || {};

window.LammaGames.chess = (function () {
  const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];
  const PIECE_VAL = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
  const PIECE_AR = { Q: "ملكة", R: "قلعة", B: "فيل", N: "حصان" };

  let root = null;
  let api = null;
  let clockId = null;
  let aiTimerId = null;
  let paused = false;
  let st = null;

  function clearTimers() {
    if (clockId) { clearInterval(clockId); clockId = null; }
    if (aiTimerId) { clearTimeout(aiTimerId); aiTimerId = null; }
  }
  function clearClock() {
    if (clockId) { clearInterval(clockId); clockId = null; }
  }
  function clearAiTimer() {
    if (aiTimerId) { clearTimeout(aiTimerId); aiTimerId = null; }
  }

  function initialBoard() {
    return [
      ["bR", "bN", "bB", "bQ", "bK", "bB", "bN", "bR"],
      ["bP", "bP", "bP", "bP", "bP", "bP", "bP", "bP"],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      ["wP", "wP", "wP", "wP", "wP", "wP", "wP", "wP"],
      ["wR", "wN", "wB", "wQ", "wK", "wB", "wN", "wR"],
    ];
  }

  function cloneBoard(b) {
    return b.map(function (row) { return row.slice(); });
  }

  function inBounds(r, c) {
    return r >= 0 && r < 8 && c >= 0 && c < 8;
  }

  function positionKey(board, turn, castling, ep) {
    const rows = board.map(function (row) {
      return row.map(function (cell) { return cell || ".."; }).join("");
    }).join("/");
    const cStr = (castling.wK ? "K" : "") + (castling.wQ ? "Q" : "") + (castling.bK ? "k" : "") + (castling.bQ ? "q" : "");
    // Only encode ep target when an actual enemy pawn can capture en passant
    let epStr = "-";
    if (ep) {
      const capRow = turn === "w" ? ep.r + 1 : ep.r - 1;
      const myPawn = turn + "P";
      if ((inBounds(capRow, ep.c - 1) && board[capRow][ep.c - 1] === myPawn) ||
          (inBounds(capRow, ep.c + 1) && board[capRow][ep.c + 1] === myPawn)) {
        epStr = FILES[ep.c] + (8 - ep.r);
      }
    }
    return rows + "|" + turn + "|" + (cStr || "-") + "|" + epStr;
  }

  function findKing(board, color) {
    const target = color + "K";
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c] === target) return { r: r, c: c };
      }
    }
    return null;
  }

  function isSquareAttacked(board, tr, tc, byColor) {
    // Pawns
    const pawnDir = byColor === "w" ? 1 : -1;
    const pr = tr + pawnDir;
    if (inBounds(pr, tc - 1) && board[pr][tc - 1] === byColor + "P") return true;
    if (inBounds(pr, tc + 1) && board[pr][tc + 1] === byColor + "P") return true;

    // Knights
    const kJumps = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
    for (let i = 0; i < kJumps.length; i++) {
      const nr = tr + kJumps[i][0], nc = tc + kJumps[i][1];
      if (inBounds(nr, nc) && board[nr][nc] === byColor + "N") return true;
    }

    // Kings
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = tr + dr, nc = tc + dc;
        if (inBounds(nr, nc) && board[nr][nc] === byColor + "K") return true;
      }
    }

    // Sliding: Bishops/Queens (diag) & Rooks/Queens (ortho)
    const diags = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
    for (let i = 0; i < diags.length; i++) {
      let nr = tr + diags[i][0], nc = tc + diags[i][1];
      while (inBounds(nr, nc)) {
        const p = board[nr][nc];
        if (p) {
          if (p[0] === byColor && (p[1] === "B" || p[1] === "Q")) return true;
          break;
        }
        nr += diags[i][0]; nc += diags[i][1];
      }
    }
    const orthos = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (let i = 0; i < orthos.length; i++) {
      let nr = tr + orthos[i][0], nc = tc + orthos[i][1];
      while (inBounds(nr, nc)) {
        const p = board[nr][nc];
        if (p) {
          if (p[0] === byColor && (p[1] === "R" || p[1] === "Q")) return true;
          break;
        }
        nr += orthos[i][0]; nc += orthos[i][1];
      }
    }
    return false;
  }

  function isInCheck(board, color) {
    const k = findKing(board, color);
    if (!k) return false;
    return isSquareAttacked(board, k.r, k.c, color === "w" ? "b" : "w");
  }

  function applyMoveToBoard(board, move, promoType) {
    const b = cloneBoard(board);
    const piece = b[move.fr][move.fc];
    b[move.fr][move.fc] = null;
    if (move.enPassant) {
      b[move.fr][move.tc] = null;
    }
    if (move.castle === "K") {
      b[move.fr][5] = b[move.fr][7];
      b[move.fr][7] = null;
    } else if (move.castle === "Q") {
      b[move.fr][3] = b[move.fr][0];
      b[move.fr][0] = null;
    }
    b[move.tr][move.tc] = move.promote ? piece[0] + (promoType || "Q") : piece;
    return b;
  }

  function legalMovesForSquare(board, r, c, castling, enPassantTarget) {
    const piece = board[r][c];
    if (!piece) return [];
    const color = piece[0];
    const opp = color === "w" ? "b" : "w";
    const type = piece[1];
    const pseudo = [];

    function pushIfOk(tr, tc, extra) {
      if (!inBounds(tr, tc)) return;
      const dst = board[tr][tc];
      if (dst && dst[0] === color) return;
      pseudo.push(Object.assign({ fr: r, fc: c, tr: tr, tc: tc, capture: Boolean(dst) }, extra || {}));
    }

    if (type === "P") {
      const dir = color === "w" ? -1 : 1;
      const startRow = color === "w" ? 6 : 1;
      const promoRow = color === "w" ? 0 : 7;
      if (inBounds(r + dir, c) && !board[r + dir][c]) {
        pseudo.push({ fr: r, fc: c, tr: r + dir, tc: c, capture: false, promote: r + dir === promoRow });
        if (r === startRow && !board[r + dir * 2][c]) {
          pseudo.push({ fr: r, fc: c, tr: r + dir * 2, tc: c, capture: false, doublePawn: true });
        }
      }
      [-1, 1].forEach(function (dc) {
        const nr = r + dir, nc = c + dc;
        if (!inBounds(nr, nc)) return;
        const dst = board[nr][nc];
        if (dst && dst[0] === opp) {
          pseudo.push({ fr: r, fc: c, tr: nr, tc: nc, capture: true, promote: nr === promoRow });
        } else if (enPassantTarget && enPassantTarget.r === nr && enPassantTarget.c === nc) {
          pseudo.push({ fr: r, fc: c, tr: nr, tc: nc, capture: true, enPassant: true });
        }
      });
    } else if (type === "N") {
      [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]].forEach(function (d) {
        pushIfOk(r + d[0], c + d[1]);
      });
    } else if (type === "B" || type === "R" || type === "Q") {
      const dirs = [];
      if (type === "B" || type === "Q") dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
      if (type === "R" || type === "Q") dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
      dirs.forEach(function (d) {
        let nr = r + d[0], nc = c + d[1];
        while (inBounds(nr, nc)) {
          const dst = board[nr][nc];
          if (!dst) {
            pseudo.push({ fr: r, fc: c, tr: nr, tc: nc, capture: false });
          } else {
            if (dst[0] === opp) pseudo.push({ fr: r, fc: c, tr: nr, tc: nc, capture: true });
            break;
          }
          nr += d[0]; nc += d[1];
        }
      });
    } else if (type === "K") {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr !== 0 || dc !== 0) pushIfOk(r + dr, c + dc);
        }
      }
      // Castling
      const backRow = color === "w" ? 7 : 0;
      if (r === backRow && c === 4 && !isInCheck(board, color)) {
        if (castling[color + "K"] && !board[backRow][5] && !board[backRow][6] &&
            board[backRow][7] === color + "R" &&
            !isSquareAttacked(board, backRow, 5, opp) &&
            !isSquareAttacked(board, backRow, 6, opp)) {
          pseudo.push({ fr: r, fc: c, tr: backRow, tc: 6, capture: false, castle: "K" });
        }
        if (castling[color + "Q"] && !board[backRow][3] && !board[backRow][2] && !board[backRow][1] &&
            board[backRow][0] === color + "R" &&
            !isSquareAttacked(board, backRow, 3, opp) &&
            !isSquareAttacked(board, backRow, 2, opp)) {
          pseudo.push({ fr: r, fc: c, tr: backRow, tc: 2, capture: false, castle: "Q" });
        }
      }
    }

    return pseudo.filter(function (m) {
      const next = applyMoveToBoard(board, m, "Q");
      return !isInCheck(next, color);
    });
  }

  function hasAnyLegalMove(board, color, castling, ep) {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c] && board[r][c][0] === color) {
          if (legalMovesForSquare(board, r, c, castling, ep).length > 0) return true;
        }
      }
    }
    return false;
  }

  function isInsufficientMaterial(board) {
    const pieces = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c] && board[r][c][1] !== "K") pieces.push({ p: board[r][c], r: r, c: c });
      }
    }
    if (pieces.length === 0) return true;
    if (pieces.length === 1 && (pieces[0].p[1] === "N" || pieces[0].p[1] === "B")) return true;
    if (pieces.length === 2 && pieces[0].p[1] === "B" && pieces[1].p[1] === "B") {
      return ((pieces[0].r + pieces[0].c) % 2) === ((pieces[1].r + pieces[1].c) % 2);
    }
    return false;
  }

  function getDisambiguation(boardBefore, piece, move, castling, ep) {
    if (piece[1] === "P" || piece[1] === "K") return "";
    const conflicts = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (r === move.fr && c === move.fc) continue;
        if (boardBefore[r][c] !== piece) continue;
        const moves = legalMovesForSquare(boardBefore, r, c, castling, ep);
        if (moves.some(function (m) { return m.tr === move.tr && m.tc === move.tc; })) {
          conflicts.push({ r: r, c: c });
        }
      }
    }
    if (conflicts.length === 0) return "";
    const sameFile = conflicts.some(function (x) { return x.c === move.fc; });
    const sameRank = conflicts.some(function (x) { return x.r === move.fr; });
    if (!sameFile) return FILES[move.fc];
    if (!sameRank) return String(8 - move.fr);
    return FILES[move.fc] + String(8 - move.fr);
  }

  function saveCurrentMatch() {
    if (!st || st.phase !== "play" || st.gameOver) return;
    window.LammaStore.saveChessMatch({
      board: cloneBoard(st.board),
      turn: st.turn,
      castling: Object.assign({}, st.castling),
      ep: st.ep ? Object.assign({}, st.ep) : null,
      lastMove: st.lastMove ? Object.assign({}, st.lastMove) : null,
      capturedByW: st.capturedByW.slice(),
      capturedByB: st.capturedByB.slice(),
      movesLog: st.movesLog.slice(-120),
      posCounts: Object.assign({}, st.posCounts),
      halfMoveClock: st.halfMoveClock,
      wTime: st.wTime,
      bTime: st.bTime,
      whiteId: st.whiteId,
      blackId: st.blackId,
      clockSec: st.clockSec,
      opponentMode: st.opponentMode,
      aiLevel: st.aiLevel,
      hintsEnabled: st.hintsEnabled,
      flipBlackPieces: st.flipBlackPieces,
      savedAt: Date.now(),
    });
  }

  function startClockLoop() {
    clearClock();
    if (st.clockSec > 0) {
      clockId = setInterval(function () {
        if (paused || !st || st.phase !== "play" || st.gameOver) return;
        if (st.turn === "w") {
          st.wTime = Math.max(0, st.wTime - 1);
          if (st.wTime <= 0) {
            finishGame("b", "وفى وقت الأبيض!");
            return;
          }
        } else {
          st.bTime = Math.max(0, st.bTime - 1);
          if (st.bTime <= 0) {
            finishGame("w", "وفى وقت الأسود!");
            return;
          }
        }
        updateClocksDom();
      }, 1000);
    }
  }

  function getAllLegalMoves(board, color, castling, ep) {
    const out = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c] && board[r][c][0] === color) {
          const ms = legalMovesForSquare(board, r, c, castling, ep);
          for (let i = 0; i < ms.length; i++) out.push(ms[i]);
        }
      }
    }
    return out;
  }

  function evalBoardForBlack(board) {
    let score = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p) continue;
        const val = p[1] === "K" ? 1000 : (PIECE_VAL[p[1]] || 0);
        // Subtle positional bonus: center control + pawn advance
        const centerDist = Math.abs(r - 3.5) + Math.abs(c - 3.5);
        const centerBonus = p[1] === "P" || p[1] === "N" || p[1] === "B" ? (3.5 - centerDist) * 0.08 : 0;
        const advanceBonus = p[1] === "P" ? (p[0] === "b" ? r * 0.05 : (7 - r) * 0.05) : 0;
        const total = val + centerBonus + advanceBonus;
        score += p[0] === "b" ? total : -total;
      }
    }
    return score;
  }

  function pickAiMove() {
    const moves = getAllLegalMoves(st.board, "b", st.castling, st.ep);
    if (moves.length === 0) return null;

    if (st.aiLevel === "easy") {
      const caps = moves.filter(function (m) { return m.capture; });
      if (caps.length > 0 && Math.random() < 0.4) {
        return caps[Math.floor(Math.random() * caps.length)];
      }
      return moves[Math.floor(Math.random() * moves.length)];
    }

    // Medium: 2-ply evaluation with random tie-breaking
    let bestScore = -999999;
    let bestMoves = [];
    for (let i = 0; i < moves.length; i++) {
      const m = moves[i];
      const nextBoard = applyMoveToBoard(st.board, m, "Q");
      const nextEp = m.doublePawn ? { r: (m.fr + m.tr) / 2, c: m.fc } : null;
      const nextCast = Object.assign({}, st.castling);
      const piece = st.board[m.fr][m.fc];
      if (piece === "bK") { nextCast.bK = false; nextCast.bQ = false; }
      if (m.fr === 0 && m.fc === 0) nextCast.bQ = false;
      if (m.fr === 0 && m.fc === 7) nextCast.bK = false;

      // Check immediate mate / stalemate
      const wMoves = getAllLegalMoves(nextBoard, "w", nextCast, nextEp);
      let score;
      if (wMoves.length === 0) {
        score = isInCheck(nextBoard, "w") ? 9999 : 0;
      } else {
        // Minimize over white's best immediate capture/response (fast shallow ply)
        let worstForBlack = 999999;
        // Evaluate top candidate replies (all captures + up to 10 quiet moves to keep instant on mobile)
        const wCaps = wMoves.filter(function (wm) { return wm.capture || wm.promote; });
        const wQuiet = wMoves.filter(function (wm) { return !wm.capture && !wm.promote; }).slice(0, 8);
        const sample = wCaps.concat(wQuiet);
        for (let j = 0; j < sample.length; j++) {
          const b2 = applyMoveToBoard(nextBoard, sample[j], "Q");
          const s2 = evalBoardForBlack(b2);
          if (s2 < worstForBlack) worstForBlack = s2;
        }
        score = worstForBlack + (isInCheck(nextBoard, "w") ? 0.35 : 0) + (m.castle ? 0.25 : 0);
      }

      if (score > bestScore + 0.01) {
        bestScore = score;
        bestMoves = [m];
      } else if (Math.abs(score - bestScore) <= 0.01) {
        bestMoves.push(m);
      }
    }
    return bestMoves[Math.floor(Math.random() * bestMoves.length)] || moves[0];
  }

  function maybeScheduleAiMove() {
    clearAiTimer();
    if (!st || st.phase !== "play" || st.gameOver || st.opponentMode !== "ai" || st.turn !== "b") {
      if (st) st.aiThinking = false;
      return;
    }
    st.aiThinking = true;
    render();
    aiTimerId = setTimeout(function () {
      aiTimerId = null;
      if (!st || st.phase !== "play" || st.gameOver || st.opponentMode !== "ai" || st.turn !== "b") return;
      if (paused) {
        maybeScheduleAiMove();
        return;
      }
      const chosen = pickAiMove();
      st.aiThinking = false;
      if (chosen) {
        executeMove(chosen, chosen.promote ? "Q" : null);
      } else {
        render();
      }
    }, 480);
  }

  function computeBoardHint() {
    if (!st || !st.hintsEnabled || st.gameOver || st.aiThinking) return null;
    if (isInCheck(st.board, st.turn)) {
      return { text: "⚠️ ملكك في كش! احمِهِ أو تحرّك فوراً", bestCap: null };
    }
    if (st.selected && st.legal.length > 0) {
      const promo = st.legal.find(function (m) { return m.promote; });
      if (promo) return { text: "♟️ فرصة ترقية البيدق للملكة!", bestCap: promo };
      const castle = st.legal.find(function (m) { return m.castle; });
      if (castle) return { text: "🏰 التبييت متاح لتأمين الملك", bestCap: castle };
      const caps = st.legal.filter(function (m) { return m.capture; });
      if (caps.length > 0) {
        caps.sort(function (a, b) {
          const ta = st.board[a.tr][a.tc] || "wP";
          const tb = st.board[b.tr][b.tc] || "wP";
          return (PIECE_VAL[tb[1]] || 0) - (PIECE_VAL[ta[1]] || 0);
        });
        const best = caps[0];
        const target = st.board[best.tr][best.tc];
        const tVal = target ? (PIECE_VAL[target[1]] || 1) : 1;
        return {
          text: tVal >= 3 ? "💡 فرصة أكل قطعة ثمينة!" : "💡 تقدر تاكل بيدق في المربع الملوّن",
          bestCap: best,
        };
      }
      return null;
    }

    // General board hint when nothing selected
    const all = getAllLegalMoves(st.board, st.turn, st.castling, st.ep);
    const hasPromo = all.some(function (m) { return m.promote; });
    if (hasPromo) return { text: "♟️ عندك بيدق قريب من الترقية في هذا الدور!", bestCap: null };
    const goodCap = all.find(function (m) {
      if (!m.capture) return false;
      const dst = m.enPassant ? st.board[m.fr][m.tc] : st.board[m.tr][m.tc];
      const src = st.board[m.fr][m.fc];
      return dst && src && (PIECE_VAL[dst[1]] || 0) > (PIECE_VAL[src[1]] || 0);
    });
    if (goodCap) return { text: "💡 توجد فرصة أكل قطعة رابحة!", bestCap: null };
    if (all.some(function (m) { return m.castle; })) return { text: "🏰 التبييت متاح الآن لحماية ملكك", bestCap: null };
    if (st.movesLog.length < 6) return { text: "✨ سيطر على وسط الرقعة وطوّر الأحصنة والفيلة", bestCap: null };
    return null;
  }

  function resumeSavedMatch() {
    const saved = window.LammaStore.getSavedChessMatch();
    if (!saved || !Array.isArray(saved.board) || saved.board.length !== 8) {
      window.LammaStore.clearSavedChessMatch();
      render();
      return;
    }
    clearTimers();
    st.board = cloneBoard(saved.board);
    st.turn = saved.turn === "b" ? "b" : "w";
    st.castling = saved.castling || { wK: true, wQ: true, bK: true, bQ: true };
    st.ep = saved.ep || null;
    st.lastMove = saved.lastMove || null;
    st.capturedByW = Array.isArray(saved.capturedByW) ? saved.capturedByW.slice() : [];
    st.capturedByB = Array.isArray(saved.capturedByB) ? saved.capturedByB.slice() : [];
    st.movesLog = Array.isArray(saved.movesLog) ? saved.movesLog.slice() : [];
    st.posCounts = saved.posCounts && typeof saved.posCounts === "object" ? Object.assign({}, saved.posCounts) : {};
    st.halfMoveClock = Number(saved.halfMoveClock) || 0;
    st.wTime = Number.isFinite(Number(saved.wTime)) ? Number(saved.wTime) : 600;
    st.bTime = Number.isFinite(Number(saved.bTime)) ? Number(saved.bTime) : 600;
    st.whiteId = saved.whiteId || st.whiteId;
    st.blackId = saved.blackId || st.blackId;
    st.clockSec = Number.isFinite(Number(saved.clockSec)) ? Number(saved.clockSec) : 600;
    st.opponentMode = saved.opponentMode === "ai" ? "ai" : "2p";
    st.aiLevel = saved.aiLevel === "easy" ? "easy" : "medium";
    st.hintsEnabled = saved.hintsEnabled !== false;
    st.flipBlackPieces = saved.opponentMode === "ai" ? false : (saved.flipBlackPieces !== false);
    st.selected = null;
    st.legal = [];
    st.history = [];
    st.pendingPromo = null;
    st.gameOver = null;
    st.aiThinking = false;
    st.phase = "play";
    window.LammaAudio.meme("round_start", "click");
    render();
    startClockLoop();
    maybeScheduleAiMove();
  }

  function resetSetup() {
    clearTimers();
    const players = window.LammaStore.getPlayers();
    const p1 = players[0];
    const p2 = players[1] || players[0];
    st = {
      phase: "setup",
      setupStep: 0,
      setupDir: "next",
      opponentMode: "2p", // "2p" | "ai"
      aiLevel: "medium", // "easy" | "medium"
      hintsEnabled: true,
      aiThinking: false,
      whiteId: p1.id,
      blackId: p2.id,
      clockSec: 600, // 0 = untimed
      flipBlackPieces: true,
      fullscreen: false,
      // runtime
      board: initialBoard(),
      turn: "w",
      castling: { wK: true, wQ: true, bK: true, bQ: true },
      ep: null,
      selected: null,
      legal: [],
      lastMove: null,
      justMovedCapture: false,
      animateLastMove: false,
      capturedByW: [],
      capturedByB: [],
      movesLog: [],
      history: [],
      posCounts: {},
      halfMoveClock: 0,
      pendingPromo: null,
      wTime: 600,
      bTime: 600,
      gameOver: null,
    };
    render();
  }

  function startMatch() {
    clearTimers();
    window.LammaStore.clearSavedChessMatch();
    st.board = initialBoard();
    st.turn = "w";
    st.castling = { wK: true, wQ: true, bK: true, bQ: true };
    st.ep = null;
    st.selected = null;
    st.legal = [];
    st.lastMove = null;
    st.justMovedCapture = false;
    st.animateLastMove = false;
    st.capturedByW = [];
    st.capturedByB = [];
    st.movesLog = [];
    st.history = [];
    st.halfMoveClock = 0;
    st.posCounts = {};
    const startKey = positionKey(st.board, st.turn, st.castling, st.ep);
    st.posCounts[startKey] = 1;
    st.pendingPromo = null;
    st.wTime = st.clockSec;
    st.bTime = st.clockSec;
    st.gameOver = null;
    st.aiThinking = false;
    if (st.opponentMode === "ai") st.flipBlackPieces = false;
    st.phase = "play";
    window.LammaAudio.meme("round_start", "click");
    render();
    startClockLoop();
  }

  function updateClocksDom() {
    if (!root || !st || st.clockSec <= 0) return;
    root.querySelectorAll(".ch-clock-w").forEach(function (wEl) {
      wEl.textContent = window.LammaStore.formatTime(st.wTime);
      wEl.classList.toggle("urgent", st.wTime <= 20 && st.turn === "w" && !st.gameOver);
    });
    root.querySelectorAll(".ch-clock-b").forEach(function (bEl) {
      bEl.textContent = window.LammaStore.formatTime(st.bTime);
      bEl.classList.toggle("urgent", st.bTime <= 20 && st.turn === "b" && !st.gameOver);
    });
  }

  function formatNotation(boardBefore, piece, move, promoType, castling, ep, isCheck, isMate) {
    if (move.castle === "K") return "O-O" + (isMate ? "#" : isCheck ? "+" : "");
    if (move.castle === "Q") return "O-O-O" + (isMate ? "#" : isCheck ? "+" : "");
    const dis = getDisambiguation(boardBefore, piece, move, castling, ep);
    const pLetter = piece[1] === "P" ? "" : piece[1];
    const cap = move.capture ? (piece[1] === "P" ? FILES[move.fc] + "x" : "x") : "";
    const sq = FILES[move.tc] + (8 - move.tr);
    const pr = move.promote ? "=" + (promoType || "Q") : "";
    const epTag = move.enPassant ? " e.p." : "";
    return pLetter + dis + cap + sq + pr + (isMate ? "#" : isCheck ? "+" : "") + epTag;
  }

  function executeMove(move, promoType) {
    const boardBefore = cloneBoard(st.board);
    const castlingBefore = Object.assign({}, st.castling);
    const epBefore = st.ep ? Object.assign({}, st.ep) : null;
    const piece = st.board[move.fr][move.fc];
    const target = move.enPassant ? st.board[move.fr][move.tc] : st.board[move.tr][move.tc];

    st.history.push({
      board: boardBefore,
      turn: st.turn,
      castling: castlingBefore,
      ep: epBefore,
      lastMove: st.lastMove ? Object.assign({}, st.lastMove) : null,
      capturedByW: st.capturedByW.slice(),
      capturedByB: st.capturedByB.slice(),
      movesLog: st.movesLog.slice(),
      halfMoveClock: st.halfMoveClock,
      posCounts: Object.assign({}, st.posCounts),
    });

    if (target) {
      if (st.turn === "w") st.capturedByW.push(target);
      else st.capturedByB.push(target);
      if (target[1] === "Q") {
        const shown = window.LammaMontage && window.LammaMontage.trigger("bw_shock", {
          caption: "الملكة مشات؟!",
          badge: "ضربة قاضية 👑",
        });
        if (!shown) window.LammaAudio.meme("slap", "capture");
      } else if (target[1] !== "P") {
        window.LammaAudio.meme("slap", "capture");
      } else {
        window.LammaAudio.capture();
      }
    } else {
      window.LammaAudio.place();
    }

    st.board = applyMoveToBoard(st.board, move, promoType);

    // Update castling rights
    if (piece === "wK") { st.castling.wK = false; st.castling.wQ = false; }
    if (piece === "bK") { st.castling.bK = false; st.castling.bQ = false; }
    if (move.fr === 7 && move.fc === 0) st.castling.wQ = false;
    if (move.fr === 7 && move.fc === 7) st.castling.wK = false;
    if (move.fr === 0 && move.fc === 0) st.castling.bQ = false;
    if (move.fr === 0 && move.fc === 7) st.castling.bK = false;
    if (move.tr === 7 && move.tc === 0) st.castling.wQ = false;
    if (move.tr === 7 && move.tc === 7) st.castling.wK = false;
    if (move.tr === 0 && move.tc === 0) st.castling.bQ = false;
    if (move.tr === 0 && move.tc === 7) st.castling.bK = false;

    st.halfMoveClock = (piece[1] === "P" || target) ? 0 : (st.halfMoveClock + 1);
    st.ep = move.doublePawn ? { r: (move.fr + move.tr) / 2, c: move.fc } : null;
    st.lastMove = { fr: move.fr, fc: move.fc, tr: move.tr, tc: move.tc };
    st.justMovedCapture = Boolean(target);
    st.animateLastMove = true;
    st.selected = null;
    st.legal = [];
    st.pendingPromo = null;

    const nextTurn = st.turn === "w" ? "b" : "w";
    st.turn = nextTurn;
    const inChk = isInCheck(st.board, nextTurn);
    const hasMoves = hasAnyLegalMove(st.board, nextTurn, st.castling, st.ep);
    const isMate = inChk && !hasMoves;

    const key = positionKey(st.board, st.turn, st.castling, st.ep);
    st.posCounts[key] = (st.posCounts[key] || 0) + 1;

    st.movesLog.push(formatNotation(boardBefore, piece, move, promoType, castlingBefore, epBefore, inChk, isMate));

    if (isMate) {
      finishGame(nextTurn === "w" ? "b" : "w", "كش مات! لعبة عالمية!");
      return;
    }
    if (!hasMoves) {
      finishGame("draw", "تعادل (خنق الملك / Stalemate)!");
      return;
    }
    if (isInsufficientMaterial(st.board)) {
      finishGame("draw", "تعادل لنقص القطع!");
      return;
    }
    if (st.posCounts[key] >= 3) {
      finishGame("draw", "تعادل لتكرار نفس الوضعية 3 مرات!");
      return;
    }
    if (st.halfMoveClock >= 100) {
      finishGame("draw", "تعادل بقاعدة الـ 50 نقلة دون أكل أو تحريك بيدق!");
      return;
    }
    if (inChk) {
      window.LammaAudio.meme("shocked", "check");
      api.toast("⚠️ كش!");
    }
    saveCurrentMatch();
    render();
    maybeScheduleAiMove();
  }

  function finishGame(winnerColor, reason) {
    clearTimers();
    window.LammaStore.clearSavedChessMatch();
    st.aiThinking = false;
    st.pendingPromo = null;
    st.gameOver = { winner: winnerColor, reason: reason };
    const isAi = st.opponentMode === "ai";
    const participants = isAi ? [st.whiteId] : [st.whiteId, st.blackId];
    const ptsMap = {};
    if (winnerColor === "w") {
      window.LammaStore.addWins([st.whiteId], 1, "chess");
      ptsMap[st.whiteId] = 3;
      const isMate = reason && reason.indexOf("كش مات") !== -1;
      const key = isMate ? "tom" : "peace";
      const shown = window.LammaMontage && window.LammaMontage.trigger(key, {
        caption: isMate ? "كش مات! خطة أسطورية!" : "انتصار ذكي!",
        badge: isMate ? "انتصار ذكي 😼" : "نهاية الماتش 🌅",
      });
      if (!shown) window.LammaAudio.meme("hee_hee", "win");
      api.confetti();
    } else if (winnerColor === "b") {
      if (!isAi) {
        window.LammaStore.addWins([st.blackId], 1, "chess");
        ptsMap[st.blackId] = 3;
        api.confetti();
      } else {
        window.LammaStore.incrementMatchPlayed();
      }
      const isMate = reason && reason.indexOf("كش مات") !== -1;
      const key = isAi ? "tired" : (isMate ? "tom" : "peace");
      const shown = window.LammaMontage && window.LammaMontage.trigger(key, {
        caption: isAi ? "غلبك الحاسوب المرة هاذي!" : (isMate ? "كش مات! خطة أسطورية!" : "تقبّل الهزيمة بسلام..."),
        badge: isAi ? "حاول مجدداً 🤖" : (isMate ? "انتصار ذكي 😼" : "نهاية الماتش 🌅"),
      });
      if (!shown) window.LammaAudio.meme(isAi ? "fail_laugh" : "hee_hee", "win");
    } else {
      window.LammaStore.incrementMatchPlayed();
      participants.forEach(function (pid) { ptsMap[pid] = 1; });
      window.LammaAudio.reveal();
    }
    if (api && api.onGameResult) api.onGameResult("chess", ptsMap, participants);
    render();
  }

  function undoMove() {
    if (!st || st.history.length === 0 || st.gameOver) return;
    clearAiTimer();
    st.aiThinking = false;
    // In AI mode, if it's player's turn (white) and we have at least 2 plies, undo both AI and player move
    const steps = (st.opponentMode === "ai" && st.turn === "w" && st.history.length >= 2) ? 2 : 1;
    let prev = null;
    for (let i = 0; i < steps; i++) {
      if (st.history.length > 0) prev = st.history.pop();
    }
    if (!prev) return;
    st.board = prev.board;
    st.turn = prev.turn;
    st.castling = prev.castling;
    st.ep = prev.ep;
    st.lastMove = prev.lastMove;
    st.capturedByW = prev.capturedByW;
    st.capturedByB = prev.capturedByB;
    st.movesLog = prev.movesLog;
    st.halfMoveClock = prev.halfMoveClock || 0;
    st.posCounts = prev.posCounts || {};
    st.justMovedCapture = false;
    st.animateLastMove = false;
    st.selected = null;
    st.legal = [];
    st.pendingPromo = null;
    saveCurrentMatch();
    window.LammaAudio.click();
    render();
  }

  function toggleFullscreen() {
    if (!st || st.phase !== "play") return;
    st.fullscreen = !st.fullscreen;
    st.animateLastMove = false;
    window.LammaAudio.flip();
    render();
  }

  function onSquareTap(r, c) {
    if (!st || st.gameOver || st.pendingPromo || paused || st.aiThinking) return;
    if (st.opponentMode === "ai" && st.turn === "b") return;
    st.animateLastMove = false;
    if (st.selected) {
      const move = st.legal.find(function (m) { return m.tr === r && m.tc === c; });
      if (move) {
        if (move.promote) {
          st.pendingPromo = move;
          window.LammaAudio.reveal();
          render();
          return;
        }
        executeMove(move, null);
        return;
      }
    }
    const piece = st.board[r][c];
    if (piece && piece[0] === st.turn) {
      st.selected = { r: r, c: c };
      st.legal = legalMovesForSquare(st.board, r, c, st.castling, st.ep);
      window.LammaAudio.click();
      render();
    } else if (piece && !st.selected) {
      // Gentle feedback when tapping opponent's piece out of turn
      window.LammaAudio.wrong();
      const sqEl = root && root.querySelector('.chess-sq[data-r="' + r + '"][data-c="' + c + '"]');
      if (sqEl) {
        sqEl.classList.remove("sq-invalid-nudge");
        void sqEl.offsetWidth;
        sqEl.classList.add("sq-invalid-nudge");
      }
    } else {
      st.selected = null;
      st.legal = [];
      render();
    }
  }

  function materialSum(list) {
    return list.reduce(function (acc, p) { return acc + (PIECE_VAL[p[1]] || 0); }, 0);
  }

  function buildBoardHtml(icons, hint) {
    const wInChk = isInCheck(st.board, "w");
    const bInChk = isInCheck(st.board, "b");
    const checkKingPos = wInChk ? findKing(st.board, "w") : (bInChk ? findKing(st.board, "b") : null);
    const bestCap = hint && hint.bestCap ? hint.bestCap : null;
    let boardHtml = "";
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const isLight = (r + c) % 2 === 0;
        const piece = st.board[r][c];
        const isSel = st.selected && st.selected.r === r && st.selected.c === c;
        const isLast = st.lastMove && ((st.lastMove.fr === r && st.lastMove.fc === c) || (st.lastMove.tr === r && st.lastMove.tc === c));
        const isJustLanded = st.animateLastMove && st.lastMove && st.lastMove.tr === r && st.lastMove.tc === c;
        const isCapFlash = isJustLanded && st.justMovedCapture;
        const isChkSq = checkKingPos && checkKingPos.r === r && checkKingPos.c === c;
        const isHintTarget = bestCap && bestCap.tr === r && bestCap.tc === c;
        const legalMove = st.legal.find(function (m) { return m.tr === r && m.tc === c; });
        const flipP = st.opponentMode !== "ai" && st.flipBlackPieces && piece && piece[0] === "b";

        const classes = [
          "chess-sq",
          isLight ? "light" : "dark",
          isLast ? "last-move" : "",
          isSel ? "selected" : "",
          isChkSq ? "check-sq" : "",
          isHintTarget ? "sq-hint-capture" : "",
          isJustLanded ? "piece-just-moved" : "",
          isCapFlash ? "sq-capture-flash" : "",
          flipP ? "piece-flipped" : "",
        ].filter(Boolean).join(" ");

        boardHtml += `
          <div class="${classes}" data-r="${r}" data-c="${c}">
            ${c === 0 ? `<span class="chess-coord rank">${8 - r}</span>` : ""}
            ${r === 7 ? `<span class="chess-coord file">${FILES[c]}</span>` : ""}
            ${piece ? icons.chessPiece(piece) : ""}
            ${legalMove ? (legalMove.capture ? `<span class="chess-ring"></span>` : `<span class="chess-dot"></span>`) : ""}
          </div>`;
      }
    }
    return boardHtml;
  }

  function bindBoardEvents() {
    if (!root) return;
    root.querySelectorAll(".chess-sq").forEach(function (sq) {
      sq.onclick = function () { onSquareTap(Number(sq.dataset.r), Number(sq.dataset.c)); };
    });
    root.querySelectorAll("[data-promo]").forEach(function (btn) {
      btn.onclick = function () {
        if (st.pendingPromo) executeMove(st.pendingPromo, btn.dataset.promo);
      };
    });
    const promoCancel = root.querySelector("#ch-promo-cancel");
    if (promoCancel) {
      promoCancel.onclick = function () {
        window.LammaAudio.click();
        st.pendingPromo = null;
        render();
      };
    }
    root.querySelectorAll("[data-ch-fs]").forEach(function (btn) {
      btn.onclick = toggleFullscreen;
    });
    root.querySelectorAll("[data-ch-undo]").forEach(function (btn) {
      btn.onclick = undoMove;
    });
    root.querySelectorAll("[data-ch-flip]").forEach(function (btn) {
      btn.onclick = function () {
        window.LammaAudio.click();
        st.flipBlackPieces = !st.flipBlackPieces;
        st.animateLastMove = false;
        render();
      };
    });
    const whiteP = window.LammaStore.getPlayer(st.whiteId);
    const blackP = st.opponentMode === "ai"
      ? { id: "ai", name: st.aiLevel === "easy" ? "الحاسوب (سهل)" : "الحاسوب (متوسط)", avatarId: 6, color: "#4B5563" }
      : window.LammaStore.getPlayer(st.blackId);
    const drawBtn = root.querySelector("#ch-draw");
    if (drawBtn) drawBtn.onclick = function () {
      api.confirm("تعادل؟", "توافقوا على إنهاء الماتش بالتعادل؟", function () {
        finishGame("draw", "تم الاتفاق على التعادل.");
      });
    };
    const resignBtn = root.querySelector("#ch-resign");
    if (resignBtn) resignBtn.onclick = function () {
      const loserName = st.opponentMode === "ai" ? whiteP.name : (st.turn === "w" ? whiteP.name : blackP.name);
      const winColor = st.opponentMode === "ai" ? "b" : (st.turn === "w" ? "b" : "w");
      api.confirm("تأكيد الاستسلام", "متأكد اللي " + loserName + " حب يستسلم؟", function () {
        finishGame(winColor, loserName + " استسلم.");
      });
    };
    root.querySelectorAll("[data-ch-rematch]").forEach(function (btn) {
      btn.onclick = function () { window.LammaAudio.click(); resetSetup(); };
    });
    root.querySelectorAll("[data-ch-home]").forEach(function (btn) {
      btn.onclick = function () { api.goHome(); };
    });
    const tNext = root.querySelector("#ch-tourn-next");
    if (tNext) tNext.onclick = function () { api.nextTournamentGame(); };
  }

  function render() {
    if (!root || !st) return;
    const prevStageScroll = root.scrollTop;
    const esc = window.LammaStore.escapeHtml;
    const players = window.LammaStore.getPlayers();
    const icons = window.LammaIcons;

    if (st.phase === "setup") {
      api.setHeader("الشطرنج المحلي", st.opponentMode === "ai" ? "لاعب ضد الحاسوب" : "لاعبان • شاشة مشتركة");
      const savedMatch = window.LammaStore.getSavedChessMatch();
      const savedBannerHtml = savedMatch ? `
        <div class="ch-saved-banner">
          <div class="ch-saved-info">
            <strong>💾 عندك ماتش محفوظ (${(savedMatch.movesLog || []).length} نقلة)</strong>
            <small>${savedMatch.opponentMode === "ai" ? "ضد الحاسوب" : "لاعبان"} • دور ${savedMatch.turn === "w" ? "الأبيض" : "الأسود"}</small>
          </div>
          <div class="ch-saved-actions">
            <button type="button" class="pill-btn gold-pill" id="ch-resume-saved">استكمال ▶</button>
            <button type="button" class="pill-btn danger-outline-pill" id="ch-discard-saved">حذف</button>
          </div>
        </div>` : "";

      const steps = [
        {
          label: "الخصم",
          icon: "♟️",
          title: "اختار نوع الماتش واللاعبين",
          subtitle: "العب ضد صاحبك أو جرّب مهاراتك ضد الحاسوب",
          html: `
            ${savedBannerHtml}
            <div>
              <span class="setup-group-label">نمط اللعب</span>
              <div class="option-grid">
                <button type="button" class="option-chip ${st.opponentMode === "2p" ? "selected" : ""}" data-om="2p">👥 لاعبان محلياً</button>
                <button type="button" class="option-chip gold-sel ${st.opponentMode === "ai" ? "selected" : ""}" data-om="ai">🤖 ضد الحاسوب</button>
              </div>
            </div>
            ${st.opponentMode === "ai" ? `
              <div>
                <span class="setup-group-label">مستوى الحاسوب</span>
                <div class="option-grid">
                  <button type="button" class="option-chip ${st.aiLevel === "easy" ? "selected" : ""}" data-ailv="easy">سهل (رايق)</button>
                  <button type="button" class="option-chip gold-sel ${st.aiLevel === "medium" ? "selected" : ""}" data-ailv="medium">متوسط (ذكي)</button>
                </div>
              </div>` : ""}
            <div>
              <span class="setup-group-label">اللاعب بالأبيض (يبدأ الأول)</span>
              <div class="option-grid">
                ${players.map(function (p) {
                  return `<button type="button" class="option-chip ${st.whiteId === p.id ? "selected" : ""}" data-w="${esc(p.id)}">${icons.playerAvatar(p.avatarId, p.color, 24)} ${esc(p.name)}</button>`;
                }).join("")}
              </div>
            </div>
            ${st.opponentMode === "2p" ? `
              <div>
                <span class="setup-group-label">اللاعب بالأسود</span>
                <div class="option-grid">
                  ${players.map(function (p) {
                    return `<button type="button" class="option-chip gold-sel ${st.blackId === p.id ? "selected" : ""}" data-b="${esc(p.id)}">${icons.playerAvatar(p.avatarId, p.color, 24)} ${esc(p.name)}</button>`;
                  }).join("")}
                </div>
              </div>` : ""}`,
        },
        {
          label: "الساعة",
          icon: "⏱️",
          title: "ساعة الشطرنج",
          subtitle: "اختار إيقاع الماتش أو العب بلا وقت",
          html: `
            <div class="option-grid">
              <button type="button" class="option-chip ${st.clockSec === 0 ? "selected" : ""}" data-clk="0">بلا وقت (قهوة رايقة)</button>
              <button type="button" class="option-chip ${st.clockSec === 300 ? "selected" : ""}" data-clk="300">5 دقائق (بليتز)</button>
              <button type="button" class="option-chip ${st.clockSec === 600 ? "selected" : ""}" data-clk="600">10 دقائق (كلاسيك)</button>
              <button type="button" class="option-chip gold-sel ${st.clockSec === 900 ? "selected" : ""}" data-clk="900">15 دقيقة (بطولة)</button>
            </div>`,
        },
        {
          label: "الطاولة",
          icon: "☕",
          title: "إعدادات الطاولة والمساعدة",
          subtitle: "وجهاً لوجه أو مع تلميحات للمبتدئين",
          html: `
            <div class="option-grid">
              ${st.opponentMode === "2p" ? `<button type="button" class="option-chip gold-sel ${st.flipBlackPieces ? "selected" : ""}" id="ch-flip-opt">🔄 قلب قطع الأسود (${st.flipBlackPieces ? "مفعّل" : "موقف"})</button>` : ""}
              <button type="button" class="option-chip ${st.hintsEnabled ? "selected" : ""}" id="ch-hints-opt">💡 تلميحات للمبتدئين (${st.hintsEnabled ? "مفعّلة" : "موقفة"})</button>
            </div>`,
        },
      ];

      const wizOpts = {
        accent: "amber",
        steps: steps,
        step: st.setupStep,
        dir: st.setupDir,
        startId: "ch-start",
        startLabel: "ابدأ الماتش! ♟️",
        startClass: "pill-btn teal-pill btn-lively-glow",
        onStepChange: function (nextStep, dir) {
          st.setupStep = nextStep;
          st.setupDir = dir;
          render();
        },
        onHome: function () { api.goHome(); },
        onStart: startMatch,
      };

      root.innerHTML = window.LammaWizard.render(wizOpts);
      window.LammaWizard.bind(root, wizOpts);

      const resBtn = root.querySelector("#ch-resume-saved");
      if (resBtn) resBtn.onclick = resumeSavedMatch;
      const disBtn = root.querySelector("#ch-discard-saved");
      if (disBtn) disBtn.onclick = function () {
        window.LammaAudio.click();
        window.LammaStore.clearSavedChessMatch();
        api.toast("تم حذف الماتش المحفوظ");
        render();
      };
      root.querySelectorAll("[data-om]").forEach(function (b) {
        b.onclick = function () {
          window.LammaAudio.click();
          st.opponentMode = b.dataset.om;
          if (st.opponentMode === "ai") st.flipBlackPieces = false;
          render();
        };
      });
      root.querySelectorAll("[data-ailv]").forEach(function (b) {
        b.onclick = function () { window.LammaAudio.click(); st.aiLevel = b.dataset.ailv; render(); };
      });
      root.querySelectorAll("[data-w]").forEach(function (b) {
        b.onclick = function () {
          window.LammaAudio.click();
          const chosen = b.dataset.w;
          if (players.length >= 2 && chosen === st.blackId) st.blackId = st.whiteId;
          st.whiteId = chosen;
          render();
        };
      });
      root.querySelectorAll("[data-b]").forEach(function (b) {
        b.onclick = function () {
          window.LammaAudio.click();
          const chosen = b.dataset.b;
          if (players.length >= 2 && chosen === st.whiteId) st.whiteId = st.blackId;
          st.blackId = chosen;
          render();
        };
      });
      root.querySelectorAll("[data-clk]").forEach(function (b) {
        b.onclick = function () { window.LammaAudio.click(); st.clockSec = Number(b.dataset.clk); render(); };
      });
      const flipOpt = root.querySelector("#ch-flip-opt");
      if (flipOpt) flipOpt.onclick = function () { window.LammaAudio.click(); st.flipBlackPieces = !st.flipBlackPieces; render(); };
      const hintsOpt = root.querySelector("#ch-hints-opt");
      if (hintsOpt) hintsOpt.onclick = function () { window.LammaAudio.click(); st.hintsEnabled = !st.hintsEnabled; render(); };
      return;
    }

    const whiteP = window.LammaStore.getPlayer(st.whiteId);
    const blackP = st.opponentMode === "ai"
      ? { id: "ai", name: st.aiLevel === "easy" ? "الحاسوب (سهل)" : "الحاسوب (متوسط)", avatarId: 6, color: "#4B5563" }
      : window.LammaStore.getPlayer(st.blackId);
    const wInChk = isInCheck(st.board, "w");
    const bInChk = isInCheck(st.board, "b");
    const diffMat = materialSum(st.capturedByW) - materialSum(st.capturedByB);
    const hint = computeBoardHint();

    api.setHeader("الشطرنج المحلي", st.gameOver ? "انتهى الماتش" : (st.aiThinking ? "🤖 الحاسوب يفكّر..." : (st.turn === "w" ? "دور الأبيض: " + whiteP.name : "دور الأسود: " + blackP.name)));

    const boardHtml = buildBoardHtml(icons, hint);

    const promoHtml = st.pendingPromo ? `
      <div class="modal-overlay chess-promo-overlay" style="z-index:980;">
        <div class="modal-card narrow-modal" style="text-align:center;">
          <h3 class="modal-title">ترقية البيدق! اختار قطعة:</h3>
          <div class="promo-grid">
            ${["Q", "R", "B", "N"].map(function (pt) {
              return `<button type="button" class="promo-btn" data-promo="${pt}">${icons.chessPiece(st.turn + pt)}<span>${PIECE_AR[pt]}</span></button>`;
            }).join("")}
          </div>
          <button type="button" id="ch-promo-cancel" class="pill-btn teal-outline-pill full-w" style="margin-top:8px;">إلغاء النقلة</button>
        </div>
      </div>` : "";

    const gameOverHtml = st.gameOver ? `
      <div class="card-surface results-card" style="border-color:var(--gold);">
        <div class="winner-trophy">${st.gameOver.winner === "draw" ? "🤝" : "👑"}</div>
        <h3 class="winner-title">
          ${st.gameOver.winner === "w" ? "ربح الأبيض: " + esc(whiteP.name) + "!" : (st.gameOver.winner === "b" ? "ربح الأسود: " + esc(blackP.name) + "!" : "تعادل!")}
        </h3>
        <p class="muted-text" style="color:var(--ink);">${esc(st.gameOver.reason)}</p>
        <div style="display:flex;gap:8px;width:100%;flex-wrap:wrap;">
          ${api.isTournament && api.isTournament() ? `
            <button type="button" id="ch-tourn-next" class="pill-btn gold-pill btn-lively-glow full-w">اللعبة التالية في السهرة ➔</button>
          ` : `
            <button type="button" data-ch-rematch="1" class="pill-btn teal-pill" style="flex:1;">ماتش جديد 🔁</button>
            <button type="button" data-ch-home="1" class="pill-btn teal-outline-pill" style="flex:1;">الرئيسية</button>
          `}
        </div>
      </div>` : "";

    const blackStripHtml = `
      <div class="chess-player-strip ${st.turn === "b" && !st.gameOver ? "active-turn" : ""} ${bInChk ? "in-check" : ""} ${st.opponentMode !== "ai" && st.flipBlackPieces ? "rotated" : ""}">
        <div style="display:flex;align-items:center;gap:8px;min-width:0;">
          ${icons.playerAvatar(blackP.avatarId, blackP.color, 30)}
          <div style="min-width:0;">
            <strong class="chess-player-name">${esc(blackP.name)} (أسود)</strong>
            <div class="chess-captured-row">
              ${st.capturedByB.map(function (p) { return icons.chessPiece(p); }).join("")}
              ${diffMat < 0 ? `<span class="mini-badge" style="padding:1px 6px;">+${Math.abs(diffMat)}</span>` : ""}
            </div>
          </div>
        </div>
        ${st.clockSec > 0 ? `<span class="ch-clock-b timer-pill ${st.bTime <= 20 && st.turn === "b" && !st.gameOver ? "urgent" : ""}">${window.LammaStore.formatTime(st.bTime)}</span>` : ""}
      </div>`;

    const whiteStripHtml = `
      <div class="chess-player-strip ${st.turn === "w" && !st.gameOver ? "active-turn" : ""} ${wInChk ? "in-check" : ""}">
        <div style="display:flex;align-items:center;gap:8px;min-width:0;">
          ${icons.playerAvatar(whiteP.avatarId, whiteP.color, 30)}
          <div style="min-width:0;">
            <strong class="chess-player-name">${esc(whiteP.name)} (أبيض)</strong>
            <div class="chess-captured-row">
              ${st.capturedByW.map(function (p) { return icons.chessPiece(p); }).join("")}
              ${diffMat > 0 ? `<span class="mini-badge" style="padding:1px 6px;">+${diffMat}</span>` : ""}
            </div>
          </div>
        </div>
        ${st.clockSec > 0 ? `<span class="ch-clock-w timer-pill ${st.wTime <= 20 && st.turn === "w" && !st.gameOver ? "urgent" : ""}">${window.LammaStore.formatTime(st.wTime)}</span>` : ""}
      </div>`;

    if (st.fullscreen) {
      root.innerHTML = `
        <div class="chess-fullscreen-overlay" role="dialog" aria-modal="true" aria-label="لوحة الشطرنج بملء الشاشة">
          <div class="chess-fs-topbar">
            <button type="button" class="pill-btn gold-pill chess-fs-exit-btn" data-ch-fs="1">تصغير اللوحة ↙</button>
            <div class="chess-fs-quick-actions">
              <button type="button" class="icon-btn chess-fs-icon-btn" data-ch-undo="1" aria-label="تراجع" ${st.history.length === 0 || st.gameOver ? "disabled" : ""}>↩️</button>
              <button type="button" class="icon-btn chess-fs-icon-btn" data-ch-flip="1" aria-label="قلب القطع">🔄</button>
            </div>
          </div>
          <div class="chess-fs-body">
            <div class="chess-fs-strip-wrap">${blackStripHtml}</div>
            <div class="chess-board-frame chess-fs-board-frame">
              <div class="chess-board">${boardHtml}</div>
            </div>
            <div class="chess-fs-strip-wrap">${whiteStripHtml}</div>
          </div>
          ${st.gameOver ? `<div class="chess-fs-gameover">${gameOverHtml}</div>` : ""}
          ${promoHtml}
        </div>`;
      bindBoardEvents();
      return;
    }

    root.innerHTML = `
      <div class="stage-container wide">
        <div class="chess-layout">
          <div style="display:flex;flex-direction:column;gap:8px;">
            <div class="chess-board-toolbar">
              <span class="mini-badge">${st.gameOver ? "انتهى الماتش" : (st.aiThinking ? "🤖 الحاسوب يفكّر..." : (st.turn === "w" ? "⚪ دور الأبيض" : "⚫ دور الأسود"))}</span>
              <button type="button" class="pill-btn chess-expand-btn" data-ch-fs="1" aria-label="تكبير لوحة الشطرنج بملء الشاشة">تكبير اللوحة ⛶</button>
            </div>
            ${hint ? `<div class="ch-hint-pill">${esc(hint.text)}</div>` : ""}
            ${blackStripHtml}
            <div class="chess-board-frame">
              <div class="chess-board">${boardHtml}</div>
            </div>
            ${whiteStripHtml}
          </div>

          <div class="chess-sidebar">
            ${gameOverHtml}
            <div class="card-surface setup-panel" style="gap:10px;padding:14px;">
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <span class="setup-group-label" style="margin:0;">سجل النقلات (${st.movesLog.length})</span>
                <span class="mini-badge">${st.turn === "w" ? "دور الأبيض" : "دور الأسود"}</span>
              </div>
              <div class="chess-moves-log" id="ch-moves-log">
                ${st.movesLog.length === 0 ? `<span class="muted-text">ابدأ بنقلة من الأبيض…</span>` : st.movesLog.map(function (m, i) {
                  return `<span class="move-chip">${i % 2 === 0 ? (Math.floor(i / 2) + 1) + ". " : ""}${esc(m)}</span>`;
                }).join("")}
              </div>
              ${!st.gameOver ? `
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                  <button type="button" data-ch-undo="1" class="pill-btn teal-outline-pill" ${st.history.length === 0 ? "disabled" : ""}>تراجع ↩️</button>
                  <button type="button" data-ch-flip="1" class="pill-btn teal-outline-pill">🔄 قلب القطع</button>
                  <button type="button" id="ch-draw" class="pill-btn gold-pill">تعادل 🤝</button>
                  <button type="button" id="ch-resign" class="pill-btn danger-outline-pill">استسلام 🏳️</button>
                </div>
                <button type="button" class="pill-btn chess-expand-btn full-w" data-ch-fs="1">ملء الشاشة بالكامل ⛶</button>
              ` : ""}
            </div>
          </div>
        </div>
        ${promoHtml}
      </div>`;

    bindBoardEvents();
    const movesLogEl = root.querySelector("#ch-moves-log");
    if (movesLogEl) movesLogEl.scrollTop = movesLogEl.scrollHeight;
    root.scrollTop = prevStageScroll;
  }

  return {
    mount: function (container, appApi) {
      root = container;
      api = appApi;
      paused = false;
      resetSetup();
    },
    handleBack: function () {
      if (st && st.pendingPromo) {
        st.pendingPromo = null;
        render();
        return true;
      }
      if (st && st.fullscreen) {
        st.fullscreen = false;
        render();
        return true;
      }
      if (st && st.phase === "setup" && st.setupStep > 0) {
        st.setupStep -= 1;
        st.setupDir = "prev";
        render();
        return true;
      }
      return false;
    },
    pause: function () { paused = true; },
    resume: function () { paused = false; },
    destroy: function () { clearTimers(); root = null; api = null; },
  };
})();
