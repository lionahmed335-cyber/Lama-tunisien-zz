/* Game 4: تحدي الذاكرة (Memory Challenge) — Solo / 2P, 3x4, 4x4, 6x4, Zellige Backs & Row-Swap Twist */
window.LammaGames = window.LammaGames || {};

window.LammaGames.memory = (function () {
  let root = null;
  let api = null;
  let timerId = null;
  let flipBackTimeout = null;
  let paused = false;
  let st = null;

  function clearTimers() {
    if (timerId) { clearInterval(timerId); timerId = null; }
    if (flipBackTimeout) { clearTimeout(flipBackTimeout); flipBackTimeout = null; }
  }

  function resetSetup() {
    clearTimers();
    const players = window.LammaStore.getPlayers();
    st = {
      phase: "setup",
      mode: players.length >= 2 ? "2p" : "1p",
      grid: "4x4", // 3x4 (6 pairs), 4x4 (8 pairs), 6x4 (12 pairs)
      moveCapEnabled: false,
      rowSwapTwist: false,
      p1Id: players[0].id,
      p2Id: (players[1] || players[0]).id,
      // runtime
      cards: [],
      cols: 4,
      flipped: [],
      lock: false,
      turnIdx: 0,
      scores: [],
      moves: 0,
      maxMoves: 0,
      elapsedSec: 0,
      twistCounter: 0,
      resultReason: "",
    };
    render();
  }

  function gridMeta(grid) {
    if (grid === "3x4") return { pairs: 6, cols: 4, cap: 18 };
    if (grid === "6x4") return { pairs: 12, cols: 6, cap: 34 };
    return { pairs: 8, cols: 4, cap: 24 };
  }

  function startMatch() {
    const meta = gridMeta(st.grid);
    const chosenIcons = window.LammaStore.shuffle(window.MEMORY_DECK).slice(0, meta.pairs);
    const deck = window.LammaStore.shuffle(chosenIcons.concat(chosenIcons)).map(function (item, idx) {
      return { uid: idx, iconId: item.id, label: item.label, flipped: false, matched: false };
    });

    const p1 = window.LammaStore.getPlayer(st.p1Id);
    const p2 = window.LammaStore.getPlayer(st.p2Id);
    st.cards = deck;
    st.cols = meta.cols;
    st.flipped = [];
    st.lock = false;
    st.turnIdx = 0;
    st.moves = 0;
    st.maxMoves = st.moveCapEnabled ? meta.cap : 0;
    st.elapsedSec = 0;
    st.twistCounter = 0;
    st.scores = [{ player: p1, pairs: 0, pts: 0, streak: 0, maxStreak: 0 }];
    if (st.mode === "2p") {
      st.scores.push({ player: p2, pairs: 0, pts: 0, streak: 0, maxStreak: 0 });
    }
    st.phase = "play";
    window.LammaAudio.meme("round_start", "click");
    render();

    clearTimers();
    timerId = setInterval(function () {
      if (paused || st.phase !== "play") return;
      st.elapsedSec += 1;
      const tEl = root && root.querySelector("#mem-time-pill");
      if (tEl) tEl.textContent = "⏱️ " + window.LammaStore.formatTime(st.elapsedSec);
    }, 1000);
  }

  function maybeRowSwapTwist() {
    if (!st.rowSwapTwist) return;
    st.twistCounter += 1;
    if (st.twistCounter < 4) return;
    st.twistCounter = 0;
    // Pick a row with at least 2 unmatched face-down cards and swap two of them!
    const rows = Math.ceil(st.cards.length / st.cols);
    const rowIdx = Math.floor(Math.random() * rows);
    const indices = [];
    for (let c = 0; c < st.cols; c++) {
      const i = rowIdx * st.cols + c;
      if (i < st.cards.length && !st.cards[i].matched && !st.cards[i].flipped) {
        indices.push(i);
      }
    }
    if (indices.length >= 2) {
      const a = indices[0];
      const b = indices[indices.length - 1];
      const tmp = st.cards[a];
      st.cards[a] = st.cards[b];
      st.cards[b] = tmp;
      api.toast("🔀 تبديل صف! ركّز في الصف " + (rowIdx + 1) + "!");
      const shown = window.LammaMontage && window.LammaMontage.trigger("suspect", {
        chance: 0.7,
        caption: "بدّلنا الكروت!",
        badge: "فخ الذاكرة 🔀",
        durationMs: 1500,
      });
      if (!shown) window.LammaAudio.meme("shocked", "reveal");
      render();
    }
  }

  function onCardTap(pos) {
    if (paused || st.lock || st.phase !== "play") return;
    const card = st.cards[pos];
    if (!card || card.flipped || card.matched) return;

    card.flipped = true;
    st.flipped.push(pos);
    window.LammaAudio.flip();
    const cardEl = root.querySelector('[data-pos="' + pos + '"]');
    if (cardEl) cardEl.classList.add("flipped");

    if (st.flipped.length < 2) return;

    st.moves += 1;
    const i1 = st.flipped[0];
    const i2 = st.flipped[1];
    const c1 = st.cards[i1];
    const c2 = st.cards[i2];
    const cur = st.scores[st.turnIdx];

    if (c1.iconId === c2.iconId) {
      c1.matched = true;
      c2.matched = true;
      cur.pairs += 1;
      cur.streak += 1;
      if (cur.streak > cur.maxStreak) cur.maxStreak = cur.streak;
      const mult = Math.min(2.0, +(1 + (cur.streak - 1) * 0.25).toFixed(2));
      cur.pts += Math.round(100 * mult);
      st.flipped = [];
      if (cur.streak >= 2) window.LammaAudio.combo(cur.streak, "match");
      else window.LammaAudio.meme("nice", "match");

      const el1 = root.querySelector('[data-pos="' + i1 + '"]');
      const el2 = root.querySelector('[data-pos="' + i2 + '"]');
      if (el1) el1.classList.add("matched");
      if (el2) el2.classList.add("matched");

      const allMatched = st.cards.every(function (c) { return c.matched; });
      if (allMatched) {
        finishMatch("كشفتوا كل الأزواج! يعطيكم الصحة!");
        return;
      }
      updateHudDom();
      maybeRowSwapTwist();
    } else {
      cur.streak = 0;
      st.lock = true;
      window.LammaAudio.meme("slap", "wrong");
      flipBackTimeout = setTimeout(function () {
        c1.flipped = false;
        c2.flipped = false;
        st.flipped = [];
        st.lock = false;
        if (st.mode === "2p") {
          st.turnIdx = (st.turnIdx + 1) % 2;
        }
        if (st.maxMoves > 0 && st.moves >= st.maxMoves) {
          finishMatch("وفى سقف المحاولات (" + st.maxMoves + ")!");
          return;
        }
        render();
        maybeRowSwapTwist();
      }, 1500);
      updateHudDom();
    }
  }

  function finishMatch(reason) {
    clearTimers();
    const efficiencyBonus = Math.max(0, 300 - st.moves * 8 - st.elapsedSec * 2);
    if (st.mode === "1p") {
      st.scores[0].pts += efficiencyBonus;
      if (st.scores[0].pts > window.LammaStore.getStats().bestMemoryScore) {
        window.LammaStore.updateStats({ bestMemoryScore: st.scores[0].pts });
      }
      const allMatched = st.cards.every(function (c) { return c.matched; });
      if (allMatched) window.LammaStore.addWins([st.scores[0].player.id], 1);
      else window.LammaStore.incrementMatchPlayed();
    } else {
      const s0 = st.scores[0];
      const s1 = st.scores[1];
      if (s0.pairs > s1.pairs || (s0.pairs === s1.pairs && s0.pts > s1.pts)) {
        window.LammaStore.addWins([s0.player.id], 1);
      } else if (s1.pairs > s0.pairs || (s0.pairs === s1.pairs && s1.pts > s0.pts)) {
        window.LammaStore.addWins([s1.player.id], 1);
      } else {
        window.LammaStore.incrementMatchPlayed();
      }
    }
    const didWinAll = st.cards.every(function (c) { return c.matched; });
    st.resultReason = reason;
    st.phase = "result";
    if (st.mode === "1p" && !didWinAll) {
      const shown = window.LammaMontage && window.LammaMontage.trigger("peace", {
        caption: "وفات المحاولات...",
        badge: "صوت الرحمة 🌅",
      });
      if (!shown) window.LammaAudio.meme("fahh", "wrong");
    } else {
      window.LammaAudio.meme("hee_hee", "win");
      api.confetti();
    }
    render();
  }

  function updateHudDom() {
    if (!root) return;
    const mEl = root.querySelector("#mem-moves-pill");
    if (mEl) mEl.textContent = "حركات: " + st.moves + (st.maxMoves > 0 ? "/" + st.maxMoves : "");
    st.scores.forEach(function (s, i) {
      const el = root.querySelector("#mem-score-" + i);
      if (el) el.textContent = s.pairs + " أزواج • " + s.pts + " ن";
    });
  }

  function render() {
    if (!root || !st) return;
    const esc = window.LammaStore.escapeHtml;
    const players = window.LammaStore.getPlayers();
    const icons = window.LammaIcons;

    if (st.phase === "setup") {
      api.setHeader("تحدي الذاكرة", "1–2 لاعبين • زليج تونسي");
      root.innerHTML = `
        <div class="stage-container">
          <div class="card-surface setup-panel">
            <div>
              <span class="setup-group-label">نمط اللعب</span>
              <div class="option-grid">
                <button type="button" class="option-chip ${st.mode === "1p" ? "selected" : ""}" data-mode="1p">🧠 وحدك (رقم قياسي)</button>
                <button type="button" class="option-chip ${st.mode === "2p" ? "selected" : ""}" data-mode="2p">👥 لاعبين بالتناوب</button>
              </div>
            </div>
            <div>
              <span class="setup-group-label">حجم الشبكة</span>
              <div class="option-grid">
                <button type="button" class="option-chip ${st.grid === "3x4" ? "selected" : ""}" data-grid="3x4">3×4 (سهل — 6 أزواج)</button>
                <button type="button" class="option-chip ${st.grid === "4x4" ? "selected" : ""}" data-grid="4x4">4×4 (متوسط — 8 أزواج)</button>
                <button type="button" class="option-chip gold-sel ${st.grid === "6x4" ? "selected" : ""}" data-grid="6x4">6×4 (صعب — 12 زوج)</button>
              </div>
            </div>
            <div>
              <span class="setup-group-label">تحديات إضافية</span>
              <div class="option-grid">
                <button type="button" class="option-chip ${st.moveCapEnabled ? "selected" : ""}" id="mem-cap-btn">🎯 سقف المحاولات</button>
                <button type="button" class="option-chip gold-sel ${st.rowSwapTwist ? "selected" : ""}" id="mem-twist-btn">🔀 تبديل صف</button>
              </div>
            </div>
            <div>
              <span class="setup-group-label">${st.mode === "2p" ? "اللاعب الأول" : "اللاعب"}</span>
              <div class="option-grid">
                ${players.map(function (p) {
                  return `<button type="button" class="option-chip ${st.p1Id === p.id ? "selected" : ""}" data-p1="${esc(p.id)}">${icons.playerAvatar(p.avatarId, p.color, 24)} ${esc(p.name)}</button>`;
                }).join("")}
              </div>
            </div>
            ${st.mode === "2p" ? `
              <div>
                <span class="setup-group-label">اللاعب الثاني</span>
                <div class="option-grid">
                  ${players.map(function (p) {
                    return `<button type="button" class="option-chip ${st.p2Id === p.id ? "selected" : ""}" data-p2="${esc(p.id)}">${icons.playerAvatar(p.avatarId, p.color, 24)} ${esc(p.name)}</button>`;
                  }).join("")}
                </div>
              </div>
            ` : ""}
            <button type="button" id="mem-start" class="pill-btn teal-pill full-w">ابدأ التحدي! 🃏</button>
          </div>
        </div>`;

      root.querySelectorAll("[data-mode]").forEach(function (b) { b.onclick = function () { window.LammaAudio.click(); st.mode = b.dataset.mode; render(); }; });
      root.querySelectorAll("[data-grid]").forEach(function (b) { b.onclick = function () { window.LammaAudio.click(); st.grid = b.dataset.grid; render(); }; });
      root.querySelector("#mem-cap-btn").onclick = function () { window.LammaAudio.click(); st.moveCapEnabled = !st.moveCapEnabled; render(); };
      root.querySelector("#mem-twist-btn").onclick = function () { window.LammaAudio.click(); st.rowSwapTwist = !st.rowSwapTwist; render(); };
      root.querySelectorAll("[data-p1]").forEach(function (b) { b.onclick = function () { window.LammaAudio.click(); st.p1Id = b.dataset.p1; render(); }; });
      root.querySelectorAll("[data-p2]").forEach(function (b) { b.onclick = function () { window.LammaAudio.click(); st.p2Id = b.dataset.p2; render(); }; });
      root.querySelector("#mem-start").onclick = startMatch;
      return;
    }

    if (st.phase === "play") {
      api.setHeader("تحدي الذاكرة", "شبكة " + st.grid + (st.rowSwapTwist ? " • تبديل صف مفعّل" : ""));
      root.innerHTML = `
        <div class="stage-container wide">
          <div class="memory-hud">
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${st.scores.map(function (s, i) {
                const isTurn = i === st.turnIdx;
                return `
                  <div class="quiz-turn-banner" style="border-color:${isTurn ? s.player.color : "var(--border)"};background:${isTurn ? "var(--gold-soft)" : "var(--surface)"};">
                    ${icons.playerAvatar(s.player.avatarId, s.player.color, 26)}
                    <span>${esc(s.player.name)}</span>
                    <span id="mem-score-${i}" class="mini-badge">${s.pairs} أزواج • ${s.pts} ن</span>
                  </div>`;
              }).join("")}
            </div>
            <div style="display:flex;gap:6px;align-items:center;">
              <span id="mem-moves-pill" class="mini-badge badge-mode">حركات: ${st.moves}${st.maxMoves > 0 ? "/" + st.maxMoves : ""}</span>
              <span id="mem-time-pill" class="timer-pill" style="padding:4px 12px;font-size:0.9rem;">⏱️ ${window.LammaStore.formatTime(st.elapsedSec)}</span>
            </div>
          </div>
          <div class="memory-board-wrap">
            <div class="memory-grid grid-${st.grid}">
              ${st.cards.map(function (c, pos) {
                return `
                  <button type="button" class="mem-card ${c.flipped ? "flipped" : ""} ${c.matched ? "matched" : ""}" data-pos="${pos}" aria-label="${c.flipped || c.matched ? esc(c.label) : "بطاقة مقلوبة"}">
                    <div class="mem-card-inner">
                      <div class="mem-card-face mem-back">${icons.memoryCardBack}</div>
                      <div class="mem-card-face mem-front">
                        ${icons.memoryIcons[c.iconId] || ""}
                        <span class="mem-label">${esc(c.label)}</span>
                      </div>
                    </div>
                  </button>`;
              }).join("")}
            </div>
          </div>
        </div>`;

      root.querySelectorAll("[data-pos]").forEach(function (btn) {
        btn.onclick = function () { onCardTap(Number(btn.dataset.pos)); };
      });
      return;
    }

    if (st.phase === "result") {
      const sorted = st.scores.slice().sort(function (a, b) {
        if (b.pairs !== a.pairs) return b.pairs - a.pairs;
        return b.pts - a.pts;
      });
      const isTie = st.mode === "2p" && sorted[0].pairs === sorted[1].pairs && sorted[0].pts === sorted[1].pts;
      api.setHeader("تحدي الذاكرة", "نتيجة التحدي");
      root.innerHTML = `
        <div class="stage-container">
          <div class="card-surface results-card">
            <div class="winner-trophy">🧠</div>
            <h3 class="winner-title">${isTie ? "تعادل مشوّق!" : "ربح " + esc(sorted[0].player.name) + "!"}</h3>
            <p class="muted-text" style="color:var(--ink);">${esc(st.resultReason)}</p>
            <div class="stats-strip" style="width:100%;">
              <div class="stat-box"><span class="stat-val">${st.moves}</span><span class="stat-lbl">محاولات</span></div>
              <div class="stat-box"><span class="stat-val">${window.LammaStore.formatTime(st.elapsedSec)}</span><span class="stat-lbl">الوقت</span></div>
            </div>
            <div class="results-table">
              ${sorted.map(function (s, i) {
                return `
                  <div class="results-row ${i === 0 && !isTie ? "is-winner" : ""}">
                    <div style="display:flex;align-items:center;gap:8px;">
                      ${icons.playerAvatar(s.player.avatarId, s.player.color, 32)}
                      <span>${esc(s.player.name)}</span>
                    </div>
                    <span>${s.pairs} أزواج • ${s.pts} نقطة (سلسلة ${s.maxStreak})</span>
                  </div>`;
              }).join("")}
            </div>
            <div style="display:flex;gap:10px;width:100%;flex-wrap:wrap;margin-top:6px;">
              <button type="button" id="mem-again" class="pill-btn teal-pill" style="flex:1;">نعاودوا 🔁</button>
              <button type="button" id="mem-home" class="pill-btn teal-outline-pill" style="flex:1;">الرئيسية</button>
            </div>
          </div>
        </div>`;
      root.querySelector("#mem-again").onclick = function () { window.LammaAudio.click(); resetSetup(); };
      root.querySelector("#mem-home").onclick = function () { api.goHome(); };
    }
  }

  return {
    mount: function (container, appApi) {
      root = container;
      api = appApi;
      paused = false;
      resetSetup();
    },
    pause: function () { paused = true; },
    resume: function () { paused = false; },
    destroy: function () { clearTimers(); root = null; api = null; },
  };
})();
