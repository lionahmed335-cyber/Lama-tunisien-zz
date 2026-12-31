/* Game 3: حلبة الأسئلة (Quiz Arena) — 1–4 Players, 90 Questions, Streaks & Explanations */
window.LammaGames = window.LammaGames || {};

window.LammaGames.quiz = (function () {
  const TIER_PTS = { easy: 100, medium: 200, hard: 300 };
  const TIER_LABEL = { easy: "مبتدئ", medium: "متوسط", hard: "متقدم" };
  const OPT_KEYS = ["أ", "ب", "ج", "د"];

  let root = null;
  let api = null;
  let timerId = null;
  let paused = false;
  let st = null;

  function clearTimer() {
    if (timerId) { clearInterval(timerId); timerId = null; }
  }

  function resetSetup() {
    clearTimer();
    const players = window.LammaStore.getPlayers();
    st = {
      phase: "setup",
      setupStep: 0,
      setupDir: "next",
      selectedIds: players.slice(0, Math.min(players.length, 2)).map(function (p) { return p.id; }),
      tier: "mix",
      perPlayerCount: 4,
      timerSec: 20, // 0 = untimed
      // runtime
      deck: [],
      qIdx: 0,
      turnIdx: 0,
      timeLeft: 20,
      answered: false,
      chosenIdx: null,
      scores: [],
    };
    render();
  }

  function startMatch() {
    if (st.selectedIds.length < 1) {
      api.toast("اختار لاعب واحد على الأقل!");
      return;
    }
    const all = window.LammaStore.getPlayers();
    const active = st.selectedIds.map(function (id) {
      return all.find(function (p) { return p.id === id; });
    }).filter(Boolean);

    const pool = window.QUIZ_QUESTIONS.filter(function (q) {
      return st.tier === "mix" ? true : q.tier === st.tier;
    });
    const totalNeeded = Math.min(pool.length, active.length * st.perPlayerCount);
    st.deck = window.LammaStore.shuffle(pool).slice(0, totalNeeded);
    st.scores = active.map(function (p) {
      return { player: p, pts: 0, correct: 0, total: 0, streak: 0, maxStreak: 0, timeBonus: 0, totalMs: 0, used5050: false, usedExtraTime: false };
    });
    st.qIdx = 0;
    st.turnIdx = 0;
    st.answered = false;
    st.chosenIdx = null;
    st.hiddenOpts = [];
    st.phase = "play";
    startQuestionTimer();
    window.LammaAudio.meme("round_start", "click");
    render();
  }

  function startQuestionTimer() {
    clearTimer();
    st.timeLeft = st.timerSec;
    st.qStartMs = Date.now();
    if (st.timerSec <= 0) return;
    timerId = setInterval(function () {
      if (paused || st.answered || st.phase !== "play") return;
      st.timeLeft -= 1;
      if (st.timeLeft <= 5 && st.timeLeft > 0) window.LammaAudio.tick();
      updateTimerDom();
      if (st.timeLeft <= 0) {
        clearTimer();
        handleAnswer(-1);
      }
    }, 1000);
  }

  function updateTimerDom() {
    if (!root || st.timerSec <= 0) return;
    const pill = root.querySelector("#qz-timer-pill");
    const bar = root.querySelector("#qz-progress-fill");
    if (pill) {
      pill.textContent = "⏱️ " + st.timeLeft + "ث";
      pill.classList.toggle("urgent", st.timeLeft <= 5);
    }
    if (bar) {
      bar.style.width = Math.max(0, (st.timeLeft / st.timerSec) * 100) + "%";
    }
  }

  function streakMultiplier(streak) {
    if (streak <= 1) return 1;
    return Math.min(2.0, +(1 + (streak - 1) * 0.2).toFixed(1));
  }

  function handleAnswer(idx) {
    if (st.answered) return;
    clearTimer();
    st.answered = true;
    st.chosenIdx = idx;
    const q = st.deck[st.qIdx];
    const rec = st.scores[st.turnIdx];
    rec.total += 1;
    rec.totalMs += Math.min(60000, Date.now() - (st.qStartMs || Date.now()));

    if (idx === q.a) {
      rec.correct += 1;
      rec.streak += 1;
      if (rec.streak > rec.maxStreak) rec.maxStreak = rec.streak;
      const mult = streakMultiplier(rec.streak);
      const base = TIER_PTS[q.tier] || 100;
      const speedBonus = st.timerSec > 0 ? Math.round((st.timeLeft / st.timerSec) * 50) : 0;
      rec.lastGain = Math.round(base * mult) + speedBonus;
      rec.lastMult = mult;
      rec.lastSpeed = speedBonus;
      rec.pts += rec.lastGain;
      rec.timeBonus += speedBonus;
      if (rec.streak >= 2) window.LammaAudio.combo(rec.streak, "correct");
      else window.LammaAudio.meme("nice", "correct");
    } else {
      const brokenStreak = rec.streak;
      rec.streak = 0;
      rec.lastGain = 0;
      rec.lastMult = 1;
      rec.lastSpeed = 0;
      if (brokenStreak >= 3) {
        const shown = window.LammaMontage && window.LammaMontage.trigger("bw_shock", {
          caption: "انكسر الكومبو!",
          badge: "سلسلة " + brokenStreak + " راحت! 😳",
        });
        if (!shown) window.LammaAudio.wrong();
      } else {
        window.LammaAudio.wrong();
      }
    }
    render();
  }

  function nextQuestion() {
    window.LammaAudio.click();
    if (st.qIdx + 1 >= st.deck.length) {
      st.phase = "result";
      const sorted = st.scores.slice().sort(function (a, b) { return b.pts - a.pts; });
      const topPts = sorted[0].pts;
      if (topPts > window.LammaStore.getStats().bestQuizScore) {
        window.LammaStore.updateStats({ bestQuizScore: topPts });
      }
      const winnerIds = sorted.filter(function (s) { return s.pts === topPts && topPts > 0; }).map(function (s) { return s.player.id; });
      if (winnerIds.length > 0) window.LammaStore.addWins(winnerIds, 1, "quiz");
      else window.LammaStore.incrementMatchPlayed();
      if (api && api.onGameResult) {
        const ptsMap = {};
        sorted.forEach(function (s, i) { ptsMap[s.player.id] = i === 0 ? 3 : (i === 1 ? 2 : (i === 2 ? 1 : 0)); });
        api.onGameResult("quiz", ptsMap, sorted.map(function (s) { return s.player.id; }));
      }
      const shown = window.LammaMontage && window.LammaMontage.trigger("mj", {
        chance: 0.7,
        caption: "بطل الحلبة بلا منازع!",
        badge: "هي هي! مبروك 🏆",
      });
      if (!shown) window.LammaAudio.meme("hee_hee", "win");
      api.confetti();
      render();
      return;
    }
    st.qIdx += 1;
    st.turnIdx = (st.turnIdx + 1) % st.scores.length;
    st.answered = false;
    st.chosenIdx = null;
    st.hiddenOpts = [];
    startQuestionTimer();
    render();
  }

  function render() {
    if (!root || !st) return;
    const esc = window.LammaStore.escapeHtml;
    const players = window.LammaStore.getPlayers();
    const icons = window.LammaIcons;

    if (st.phase === "setup") {
      api.setHeader("حلبة الأسئلة", "1–4 لاعبين • 90 سؤال تونسي وعام");
      const steps = [
        {
          label: "اللاعبون",
          icon: "👥",
          title: "شكون داخل الحلبة؟",
          subtitle: "اختار من 1 حتى 4 لاعبين (" + st.selectedIds.length + " مختارين)",
          html: `
            <div class="roster-select-grid">
              ${players.map(function (p) {
                const sel = st.selectedIds.includes(p.id);
                return `
                  <button type="button" class="selectable-player ${sel ? "selected" : ""}" data-pid="${esc(p.id)}">
                    ${icons.playerAvatar(p.avatarId, p.color, 34)}
                    <span>${esc(p.name)}</span>
                    <span class="check-dot">${sel ? "✓" : ""}</span>
                  </button>`;
              }).join("")}
            </div>`,
        },
        {
          label: "المستوى",
          icon: "🎯",
          title: "المستوى وعدد الأسئلة",
          subtitle: "حدّد صعوبة التحدي وقداش من سؤال لكل لاعب",
          html: `
            <div>
              <span class="setup-group-label">مستوى الأسئلة</span>
              <div class="option-grid">
                <button type="button" class="option-chip ${st.tier === "mix" ? "selected" : ""}" data-tier="mix">🎲 مخلّط (الكل)</button>
                <button type="button" class="option-chip ${st.tier === "easy" ? "selected" : ""}" data-tier="easy">مبتدئ (100 نقطة)</button>
                <button type="button" class="option-chip ${st.tier === "medium" ? "selected" : ""}" data-tier="medium">متوسط (200 نقطة)</button>
                <button type="button" class="option-chip gold-sel ${st.tier === "hard" ? "selected" : ""}" data-tier="hard">متقدم (300 نقطة)</button>
              </div>
            </div>
            <div>
              <span class="setup-group-label">عدد الأسئلة لكل لاعب</span>
              <div class="option-grid">
                <button type="button" class="option-chip ${st.perPlayerCount === 3 ? "selected" : ""}" data-cnt="3">3 أسئلة</button>
                <button type="button" class="option-chip ${st.perPlayerCount === 4 ? "selected" : ""}" data-cnt="4">4 أسئلة</button>
                <button type="button" class="option-chip ${st.perPlayerCount === 6 ? "selected" : ""}" data-cnt="6">6 أسئلة</button>
              </div>
            </div>`,
        },
        {
          label: "المؤقت",
          icon: "⏱️",
          title: "مؤقت كل سؤال",
          subtitle: "الإجابة الأسرع تعطيك نقاط سرعة إضافية!",
          html: `
            <div class="option-grid">
              <button type="button" class="option-chip ${st.timerSec === 15 ? "selected" : ""}" data-tm="15">15 ثانية (سريع)</button>
              <button type="button" class="option-chip ${st.timerSec === 20 ? "selected" : ""}" data-tm="20">20 ثانية (متوازن)</button>
              <button type="button" class="option-chip ${st.timerSec === 30 ? "selected" : ""}" data-tm="30">30 ثانية (هادي)</button>
              <button type="button" class="option-chip gold-sel ${st.timerSec === 0 ? "selected" : ""}" data-tm="0">بلا وقت</button>
            </div>`,
        },
      ];

      const wizOpts = {
        accent: "indigo",
        steps: steps,
        step: st.setupStep,
        dir: st.setupDir,
        startId: "qz-start",
        startLabel: "ادخل الحلبة! 🏆",
        startClass: "pill-btn gold-pill btn-lively-glow",
        canProceed: function (curStep) {
          if (curStep === 0 && st.selectedIds.length < 1) {
            api.toast("اختار لاعب واحد على الأقل!");
            return false;
          }
          return true;
        },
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

      root.querySelectorAll("[data-pid]").forEach(function (btn) {
        btn.onclick = function () {
          window.LammaAudio.click();
          const id = btn.dataset.pid;
          if (st.selectedIds.includes(id)) {
            st.selectedIds = st.selectedIds.filter(function (x) { return x !== id; });
          } else if (st.selectedIds.length < 4) {
            st.selectedIds.push(id);
          } else {
            api.toast("الحد الأقصى 4 لاعبين في حلبة الأسئلة!");
          }
          render();
        };
      });
      root.querySelectorAll("[data-tier]").forEach(function (b) { b.onclick = function () { window.LammaAudio.click(); st.tier = b.dataset.tier; render(); }; });
      root.querySelectorAll("[data-cnt]").forEach(function (b) { b.onclick = function () { window.LammaAudio.click(); st.perPlayerCount = Number(b.dataset.cnt); render(); }; });
      root.querySelectorAll("[data-tm]").forEach(function (b) { b.onclick = function () { window.LammaAudio.click(); st.timerSec = Number(b.dataset.tm); render(); }; });
      return;
    }

    if (st.phase === "play") {
      const q = st.deck[st.qIdx];
      const rec = st.scores[st.turnIdx];
      api.setHeader("حلبة الأسئلة", "سؤال " + (st.qIdx + 1) + " من " + st.deck.length);

      root.innerHTML = `
        <div class="stage-container">
          <div class="quiz-hud">
            <div class="quiz-turn-banner" style="border-color:${rec.player.color}">
              ${icons.playerAvatar(rec.player.avatarId, rec.player.color, 30)}
              <span>دور ${esc(rec.player.name)}</span>
              <span class="mini-badge">${rec.pts} نقطة</span>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              ${rec.streak >= 2 ? `<span class="streak-badge">🔥 ${rec.streak} متتالية (${streakMultiplier(rec.streak)}x)</span>` : ""}
              ${st.timerSec > 0 ? `<span id="qz-timer-pill" class="timer-pill ${st.timeLeft <= 5 ? "urgent" : ""}">⏱️ ${st.timeLeft}ث</span>` : ""}
            </div>
          </div>
          ${st.timerSec > 0 ? `
            <div class="quiz-progress-bar">
              <div id="qz-progress-fill" class="quiz-progress-fill" style="width:${Math.max(0, (st.timeLeft / st.timerSec) * 100)}%"></div>
            </div>
          ` : ""}
          <div class="card-surface quiz-question-card">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <span class="mini-badge badge-mode">${TIER_LABEL[q.tier]} • ${TIER_PTS[q.tier]} نقطة</span>
              <span class="muted-text">السؤال ${st.qIdx + 1}/${st.deck.length}</span>
            </div>
            <h3 class="quiz-question-text">${esc(q.q)}</h3>
            ${!st.answered ? `
              <div class="quiz-lifelines-row">
                <button type="button" id="qz-life-5050" class="pill-btn teal-outline-pill qz-life-btn" ${rec.used5050 ? "disabled" : ""}>
                  ✂️ حذف إجابتين ${rec.used5050 ? "(استُعملت)" : ""}
                </button>
                ${st.timerSec > 0 ? `
                  <button type="button" id="qz-life-time" class="pill-btn gold-pill qz-life-btn" ${rec.usedExtraTime ? "disabled" : ""}>
                    ⏱️ +10 ثواني ${rec.usedExtraTime ? "(استُعملت)" : ""}
                  </button>
                ` : ""}
              </div>
            ` : ""}
            <div class="quiz-options-grid">
              ${q.opts.map(function (opt, i) {
                let cls = "";
                let keyLabel = OPT_KEYS[i];
                const isHidden5050 = !st.answered && st.hiddenOpts && st.hiddenOpts.includes(i);
                if (st.answered) {
                  if (i === q.a) {
                    cls = "correct";
                    keyLabel = "✓";
                  } else if (i === st.chosenIdx) {
                    cls = "wrong";
                    keyLabel = "✕";
                  } else {
                    cls = "dimmed";
                  }
                } else if (isHidden5050) {
                  cls = "dimmed";
                }
                return `
                  <button type="button" class="quiz-option-btn ${cls}" data-opt="${i}" ${st.answered || isHidden5050 ? "disabled" : ""}>
                    <span class="quiz-option-key">${keyLabel}</span>
                    <span>${esc(opt)}</span>
                  </button>`;
              }).join("")}
            </div>
            ${st.answered ? `
              <div class="quiz-explain-box">
                <strong>${st.chosenIdx === q.a ? "✅ صحيح! +" + rec.lastGain + " نقطة (×" + rec.lastMult + (rec.lastSpeed ? " + " + rec.lastSpeed + " سرعة" : "") + ")" : (st.chosenIdx === -1 ? "⏰ وفى الوقت!" : "❌ إجابة خاطئة!")}</strong>
                <div style="margin-top:4px;">${esc(q.exp)}</div>
              </div>
              <button type="button" id="qz-next" class="pill-btn teal-pill full-w">
                ${st.qIdx + 1 >= st.deck.length ? "شوف النتيجة النهائية 🏆" : "السؤال اللي بعدو ➔"}
              </button>
            ` : ""}
          </div>
        </div>`;

      if (!st.answered) {
        root.querySelectorAll("[data-opt]").forEach(function (btn) {
          btn.onclick = function () { handleAnswer(Number(btn.dataset.opt)); };
        });
        const l50 = root.querySelector("#qz-life-5050");
        if (l50 && !rec.used5050) {
          l50.onclick = function () {
            rec.used5050 = true;
            const wrongIdxs = [0, 1, 2, 3].filter(function (i) { return i !== q.a && i < q.opts.length; });
            st.hiddenOpts = window.LammaStore.shuffle(wrongIdxs).slice(0, 2);
            window.LammaAudio.bonus();
            api.toast("تم حذف إجابتين خاطئتين ✂️");
            render();
          };
        }
        const lTime = root.querySelector("#qz-life-time");
        if (lTime && !rec.usedExtraTime) {
          lTime.onclick = function () {
            rec.usedExtraTime = true;
            st.timeLeft += 10;
            window.LammaAudio.bonus();
            updateTimerDom();
            api.toast("تزادت +10 ثواني ⏱️");
            render();
          };
        }
      } else {
        root.querySelector("#qz-next").onclick = nextQuestion;
      }
      return;
    }

    if (st.phase === "result") {
      const sorted = st.scores.slice().sort(function (a, b) { return b.pts - a.pts; });
      api.setHeader("حلبة الأسئلة", "الترتيب النهائي");
      root.innerHTML = `
        <div class="stage-container">
          <div class="card-surface results-card">
            <div class="winner-trophy">🏆</div>
            <h3 class="winner-title">بطل الحلبة: ${esc(sorted[0].player.name)}!</h3>
            <div class="results-table">
              ${sorted.map(function (s, i) {
                const acc = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
                const avg = s.total > 0 ? (s.totalMs / s.total / 1000).toFixed(1) : "0.0";
                return `
                  <div class="results-row ${i === 0 ? "is-winner" : ""}" style="flex-wrap:wrap;">
                    <div style="display:flex;align-items:center;gap:8px;">
                      <span class="rank-badge">${i + 1}</span>
                      ${icons.playerAvatar(s.player.avatarId, s.player.color, 32)}
                      <span>${esc(s.player.name)}</span>
                    </div>
                    <div style="text-align:left;font-size:0.86rem;">
                      <strong style="color:var(--teal-dark);font-size:1.05rem;">${s.pts} نقطة</strong><br/>
                      <span class="muted-text">دقة ${acc}% • سرعة ${avg}ث • سلسلة ${s.maxStreak}</span>
                    </div>
                  </div>`;
              }).join("")}
            </div>
            <div style="display:flex;gap:10px;width:100%;flex-wrap:wrap;margin-top:6px;">
              ${api.isTournament && api.isTournament() ? `
                <button type="button" id="qz-tourn-next" class="pill-btn gold-pill btn-lively-glow full-w">اللعبة التالية في السهرة ➔</button>
              ` : `
                <button type="button" id="qz-again" class="pill-btn teal-pill" style="flex:1;">حلبة جديدة 🔁</button>
                <button type="button" id="qz-home" class="pill-btn teal-outline-pill" style="flex:1;">الرئيسية</button>
              `}
            </div>
          </div>
        </div>`;
      const tNext = root.querySelector("#qz-tourn-next");
      if (tNext) tNext.onclick = function () { api.nextTournamentGame(); };
      const agBtn = root.querySelector("#qz-again");
      if (agBtn) agBtn.onclick = function () { window.LammaAudio.click(); resetSetup(); };
      const hmBtn = root.querySelector("#qz-home");
      if (hmBtn) hmBtn.onclick = function () { api.goHome(); };
    }
  }

  return {
    mount: function (container, appApi) {
      root = container;
      api = appApi;
      paused = false;
      resetSetup();
    },
    handleBack: function () {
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
    destroy: function () { clearTimer(); root = null; api = null; },
  };
})();
