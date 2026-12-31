/* Main App Controller — Hub, Player Manager, Scoreboard Drawer, 10-Step Tutorial Carousel, Confetti & Back Bridge */
(function () {
  const GAMES_CATALOG = [
    {
      id: "outloop",
      title: "برا السالفة",
      mood: "🕵️ ليلة غموض وتحقيق",
      desc: "اكتشف شكون يمثّل وما يعرفش الكلمة التونسية السرية!",
      players: "3-8 لاعبين",
      mode: "تمرير الهاتف",
      accent: "#28B5BE",
      accentDark: "#0B6B73",
      soft: "rgba(40, 181, 190, 0.16)",
      grad: "linear-gradient(135deg, #1698A3 0%, #0E5869 100%)",
      cardBg: "linear-gradient(160deg, #102B31 0%, #0C171E 100%)",
      border: "rgba(232, 193, 110, 0.44)",
    },
    {
      id: "food",
      title: "تحدي ترتيب الطعام والبرغر",
      mood: "🔥 كوزينة حارة وسريعة",
      desc: "حضّر برغر، ملاوي، شباتي، بريك وكفتاجي قبل ما يغلبك الوقت!",
      players: "لاعب أو لاعبين",
      mode: "شاشة مشتركة",
      accent: "#F07A43",
      accentDark: "#B83B1A",
      soft: "rgba(240, 122, 67, 0.16)",
      grad: "linear-gradient(135deg, #E2622B 0%, #B8351D 100%)",
      cardBg: "linear-gradient(160deg, #2D1810 0%, #170F0D 100%)",
      border: "rgba(232, 193, 110, 0.44)",
    },
    {
      id: "quiz",
      title: "حلبة الأسئلة",
      mood: "⚡ أضواء المسرح والتحدي",
      desc: "90 سؤال تونسي وعام مع سلاسل نقاط ومكافآت سرعة.",
      players: "1-4 لاعبين",
      mode: "شاشة مشتركة",
      accent: "#A48CF8",
      accentDark: "#5339B8",
      soft: "rgba(164, 140, 248, 0.16)",
      grad: "linear-gradient(135deg, #6949D6 0%, #8E3CA8 100%)",
      cardBg: "linear-gradient(160deg, #22183A 0%, #120E20 100%)",
      border: "rgba(232, 193, 110, 0.44)",
    },
    {
      id: "memory",
      title: "تحدي الذاكرة",
      mood: "🌿 جنينة الياسمين والزليج",
      desc: "اقلب كروت الزليج التونسي ولقّي الأزواج بأقل محاولات.",
      players: "لاعب أو لاعبين",
      mode: "شاشة مشتركة",
      accent: "#3DC48C",
      accentDark: "#1A7C54",
      soft: "rgba(61, 196, 140, 0.16)",
      grad: "linear-gradient(135deg, #1E9464 0%, #126C69 100%)",
      cardBg: "linear-gradient(160deg, #0F2B21 0%, #0A1714 100%)",
      border: "rgba(232, 193, 110, 0.44)",
    },
    {
      id: "chess",
      title: "الشطرنج المحلي",
      mood: "☕ قهوة المدينة الأصيلة",
      desc: "ماتش كلاسيكي بقوانين كاملة وساعة وضد الحاسوب.",
      players: "1-2 لاعبين",
      mode: "شاشة مشتركة",
      accent: "#E3B354",
      accentDark: "#9E6E14",
      soft: "rgba(227, 179, 84, 0.16)",
      grad: "linear-gradient(135deg, #C98E2A 0%, #7A4B1A 100%)",
      cardBg: "linear-gradient(160deg, #2A1B12 0%, #150F0B 100%)",
      border: "rgba(232, 193, 110, 0.48)",
    },
  ];

  let activeGameId = null;
  let activeGame = null;
  let tutorialState = { open: false, gameId: null, stepIdx: 0 };
  let draftPlayers = [];
  let confirmCallback = null;
  let toastTimer = null;
  let tournamentState = {
    active: false,
    games: [],
    gameIdx: 0,
    playerIds: [],
    scores: {},
  };
  let tournDraft = {
    games: ["outloop", "food", "quiz"],
    playerIds: [],
  };

  const $ = function (id) { return document.getElementById(id); };

  function showToast(msg) {
    const el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.add("hidden"); }, 2400);
  }

  function launchConfetti() {
    const canvas = $("confetti-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = (canvas.width = window.innerWidth);
    const h = (canvas.height = window.innerHeight);
    const colors = ["#0F7B82", "#D49A2A", "#C95D3A", "#3F7D48", "#FFFDF8", "#B82E2E"];
    const parts = [];
    for (let i = 0; i < 65; i++) {
      parts.push({
        x: Math.random() * w,
        y: -20 - Math.random() * h * 0.4,
        vx: (Math.random() - 0.5) * 4,
        vy: 3 + Math.random() * 4.5,
        size: 6 + Math.random() * 7,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.2,
        color: colors[i % colors.length],
      });
    }
    let frames = 0;
    function frame() {
      ctx.clearRect(0, 0, w, h);
      parts.forEach(function (p) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      });
      frames += 1;
      if (frames < 115) requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, w, h);
    }
    requestAnimationFrame(frame);
  }

  function renderSoundIcons() {
    const s = window.LammaStore.getSettings();
    $("sound-icon").innerHTML = s.soundEnabled ? window.LammaIcons.ui.soundOn : window.LammaIcons.ui.soundOff;
    $("haptic-icon").innerHTML = s.vibrationEnabled ? window.LammaIcons.ui.vibeOn : window.LammaIcons.ui.vibeOff;
    $("btn-sound-toggle").classList.toggle("off", !s.soundEnabled);
    $("btn-haptic-toggle").classList.toggle("off", !s.vibrationEnabled);
    $("btn-game-sound").innerHTML = s.soundEnabled ? window.LammaIcons.ui.soundOn : window.LammaIcons.ui.soundOff;
    $("btn-game-sound").classList.toggle("off", !s.soundEnabled);
    const memeBtn = $("btn-soundboard");
    if (memeBtn) memeBtn.classList.toggle("off", !s.memeSoundsEnabled || !s.soundEnabled);
  }

  function renderHub() {
    const esc = window.LammaStore.escapeHtml;
    const players = window.LammaStore.getPlayers();
    $("hub-logo").innerHTML = `<img src="images/logo.png" alt="شعار لمة تونسية" class="brand-logo-img" />`;
    $("trophy-icon").innerHTML = window.LammaIcons.ui.trophy;
    $("roster-count-label").textContent = players.length + " لاعبين حاضرين (2 إلى 8 محفوظين على الجهاز)";
    const luxSub = $("lux-players-sub");
    if (luxSub) luxSub.textContent = players.length + " لاعبين حاضرين • ألقاب";

    $("hub-player-chips").innerHTML = players.map(function (p) {
      return `
        <div class="player-chip">
          ${window.LammaIcons.playerAvatar(p.avatarId, p.color, 30)}
          <span>${esc(p.name)}</span>
          <span class="player-chip-wins">🏆 ${p.wins}</span>
        </div>`;
    }).join("");

    $("games-grid").innerHTML = GAMES_CATALOG.map(function (g) {
      return `
        <article class="game-card themed-hub-card" data-card-theme="${g.id}" style="--card-accent:${g.accent};--card-accent-dark:${g.accentDark};--card-soft:${g.soft};--card-grad:${g.grad};--card-bg:${g.cardBg};--card-border:${g.border};">
          <div class="game-card-hero">
            <div class="game-card-icon">${window.LammaIcons.games[g.id]}</div>
            <div class="game-card-hero-text">
              <span class="game-mood-pill">${esc(g.mood)}</span>
              <h3 class="game-card-title">${esc(g.title)}</h3>
            </div>
          </div>
          <p class="game-card-desc">${esc(g.desc)}</p>
          <div class="game-card-badges">
            <span class="mini-badge badge-players">👥 ${esc(g.players)}</span>
            <span class="mini-badge badge-mode">📱 ${esc(g.mode)}</span>
          </div>
          <div class="game-card-actions">
            <button type="button" class="pill-btn themed-play-btn play-btn" data-launch="${g.id}">العب الآن ▶</button>
            <button type="button" class="pill-btn help-pill" data-help="${g.id}" aria-label="كيفاش تلعب ${esc(g.title)}؟">
              <span class="help-mark">؟</span>
              <span>كيفاش؟</span>
            </button>
          </div>
        </article>`;
    }).join("");

    $("games-grid").querySelectorAll("[data-launch]").forEach(function (btn) {
      btn.onclick = function () { openGame(btn.dataset.launch); };
    });
    $("games-grid").querySelectorAll("[data-help]").forEach(function (btn) {
      btn.onclick = function () { openTutorial(btn.dataset.help); };
    });
    renderSoundIcons();
  }

  function openGamesView() {
    window.LammaAudio.click();
    $("hub-view").classList.remove("active");
    $("games-view").classList.add("active");
    const sc = $("games-view").querySelector(".games-hub-scroll");
    if (sc) sc.scrollTop = 0;
  }

  function closeGamesView() {
    window.LammaAudio.click();
    $("games-view").classList.remove("active");
    $("hub-view").classList.add("active");
  }

  function openGame(gameId) {
    const mod = window.LammaGames[gameId];
    if (!mod) return;
    window.LammaAudio.click();
    if (activeGame && activeGame.destroy) activeGame.destroy();

    activeGameId = gameId;
    activeGame = mod;
    $("hub-view").classList.remove("active");
    $("games-view").classList.remove("active");
    $("game-view").setAttribute("data-theme", gameId);
    $("game-view").classList.add("active");
    $("game-stage").scrollTop = 0;

    updateTournBanner();
    mod.mount($("game-stage"), {
      setHeader: function (title, subtitle) {
        $("game-header-title").textContent = title || "";
        $("game-header-subtitle").textContent = subtitle || "";
      },
      toast: showToast,
      confetti: launchConfetti,
      goHome: requestGoHome,
      confirm: openConfirm,
      isTournament: function () { return tournamentState.active; },
      onGameResult: handleTournamentResult,
      nextTournamentGame: advanceTournamentGame,
    });

    if (!window.LammaStore.isTutorialSkipped(gameId) && !tournamentState.active) {
      openTutorial(gameId);
    }
  }

  function requestGoHome() {
    if (tournamentState.active) {
      openConfirm("إنهاء السهرة؟", "إنت في وسط بطولة سهرة متكاملة. متأكد تحب ترجع للرئيسية وتلغي البطولة؟", function () {
        resetTournament();
        goHome();
      });
      return;
    }
    goHome();
  }

  function goHome() {
    window.LammaAudio.stopAllMemes();
    if (window.LammaMontage) window.LammaMontage.hide();
    if (window.LammaVoice) window.LammaVoice.stop();
    window.LammaAudio.click();
    if (activeGame && activeGame.destroy) activeGame.destroy();
    activeGame = null;
    activeGameId = null;
    updateTournBanner();
    $("game-stage").innerHTML = "";
    $("game-view").removeAttribute("data-theme");
    $("game-view").classList.remove("active");
    $("games-view").classList.remove("active");
    $("hub-view").classList.add("active");
    renderHub();
  }

  /* ==================== SCOREBOARD DRAWER ==================== */
  function openScoreboard() {
    window.LammaAudio.click();
    const esc = window.LammaStore.escapeHtml;
    const stats = window.LammaStore.getStats();
    const sorted = window.LammaStore.getPlayers().slice().sort(function (a, b) { return b.wins - a.wins; });

    $("scoreboard-stats-strip").innerHTML = `
      <div class="stat-box"><span class="stat-val">${stats.matchesPlayed}</span><span class="stat-lbl">ماتشات تلعبت</span></div>
      <div class="stat-box"><span class="stat-val">${stats.bestQuizScore}</span><span class="stat-lbl">أعلى نقاط أسئلة</span></div>`;

    $("scoreboard-list").innerHTML = sorted.map(function (p, i) {
      const rCls = i === 0 ? "rank-1" : (i === 1 ? "rank-2" : (i === 2 ? "rank-3" : ""));
      const title = window.LammaStore.getPlayerTitle(p, i === 0);
      return `
        <div class="score-row ${rCls}">
          <span class="rank-badge">${i + 1}</span>
          ${window.LammaIcons.playerAvatar(p.avatarId, p.color, 36)}
          <div class="score-row-info">
            <span class="score-row-name">${esc(p.name)}</span>
            ${title ? `<span class="score-title-badge">${esc(title)}</span>` : ""}
          </div>
          <span class="score-row-wins">🏆 ${p.wins}</span>
        </div>`;
    }).join("");

    $("scoreboard-backdrop").classList.remove("hidden");
    $("scoreboard-drawer").classList.remove("hidden");
  }

  function closeScoreboard() {
    $("scoreboard-backdrop").classList.add("hidden");
    $("scoreboard-drawer").classList.add("hidden");
  }

  /* ==================== PLAYERS MANAGER (EXPAND-TO-FULLSCREEN EDITOR) ==================== */
  let activeZoomOverlay = null;
  let zoomTimers = [];

  function clearPlayerZoom() {
    zoomTimers.forEach(function (id) { clearTimeout(id); });
    zoomTimers = [];
    if (activeZoomOverlay && activeZoomOverlay.parentNode) {
      activeZoomOverlay.parentNode.removeChild(activeZoomOverlay);
    }
    activeZoomOverlay = null;
  }

  function openPlayersModal() {
    clearPlayerZoom();
    window.LammaAudio.click();
    draftPlayers = JSON.parse(JSON.stringify(window.LammaStore.getPlayers()));
    renderPlayersEditor();
    $("players-modal").classList.remove("hidden");
  }

  function renderPlayersEditor(highlightIdx) {
    const esc = window.LammaStore.escapeHtml;
    $("btn-add-player").disabled = draftPlayers.length >= 8;
    $("players-editor-list").innerHTML = draftPlayers.map(function (p, idx) {
      return `
        <div class="player-compact-card" data-pcard-idx="${idx}" role="button" tabindex="0" aria-label="تعديل ${esc(p.name)}">
          <div class="player-compact-main">
            <div class="player-compact-avatar" style="background:${p.color}">
              ${window.LammaIcons.playerAvatar(p.avatarId, p.color, 50)}
            </div>
            <div class="player-compact-info">
              <strong>${esc(p.name)}</strong>
              <span>🏆 ${p.wins || 0} انتصار</span>
            </div>
          </div>
          <div class="player-compact-actions">
            <span class="player-edit-pill">تعديل ✏️</span>
          </div>
        </div>`;
    }).join("");

    const list = $("players-editor-list");
    list.querySelectorAll("[data-pcard-idx]").forEach(function (card) {
      card.onclick = function () {
        openPlayerZoomEditor(Number(card.dataset.pcardIdx), card);
      };
      card.onkeydown = function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openPlayerZoomEditor(Number(card.dataset.pcardIdx), card);
        }
      };
    });

    if (Number.isInteger(highlightIdx)) {
      const target = list.querySelector('[data-pcard-idx="' + highlightIdx + '"]');
      if (target) {
        target.classList.remove("pcard-land-pulse");
        void target.offsetWidth;
        target.classList.add("pcard-land-pulse");
      }
    }
  }

  function openPlayerZoomEditor(idx, sourceCard) {
    const p = draftPlayers[idx];
    if (!p) return;
    clearPlayerZoom();
    window.LammaAudio.flip();

    const esc = window.LammaStore.escapeHtml;
    const colors = window.LammaStore.PLAYER_COLORS;
    const srcRect = sourceCard ? sourceCard.getBoundingClientRect() : null;

    let draftName = p.name;
    let draftColor = p.color;
    let draftAvatar = p.avatarId;

    const overlay = document.createElement("div");
    overlay.id = "player-zoom-overlay";
    overlay.className = "player-zoom-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.innerHTML = `
      <div class="player-zoom-backdrop"></div>
      <div class="player-zoom-sheet" id="player-zoom-sheet" style="--pz-color:${draftColor}">
        <div class="pz-top-row">
          <span class="mini-badge">تعديل اللاعب ${idx + 1}</span>
          <button type="button" class="icon-btn pz-del-btn" id="pz-delete" aria-label="حذف اللاعب" ${draftPlayers.length <= 2 ? "disabled" : ""}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>
          </button>
        </div>

        <div class="pz-hero">
          <div class="pz-avatar-big" id="pz-avatar-big" style="background:${draftColor}">
            ${window.LammaIcons.playerAvatar(draftAvatar, draftColor, 112)}
          </div>
          <div class="pz-live-name" id="pz-live-name">${esc(draftName || "لاعب " + (idx + 1))}</div>
        </div>

        <div class="pz-field">
          <label class="pz-label" for="pz-name-input">اسم اللاعب</label>
          <input id="pz-name-input" type="text" class="player-name-input pz-name-input" value="${esc(draftName)}" maxlength="16" placeholder="اكتب اسم اللاعب" />
        </div>

        <div class="pz-field">
          <span class="pz-label">اختار اللون</span>
          <div class="swatch-row pz-swatch-row" id="pz-colors">
            ${colors.map(function (c) {
              return `<button type="button" class="color-swatch ${draftColor === c ? "active" : ""}" style="--sw-color:${c}" data-pz-col="${c}" aria-label="لون"></button>`;
            }).join("")}
          </div>
        </div>

        <div class="pz-field">
          <span class="pz-label">اختار الصورة الرمزية</span>
          <div class="pz-avatar-grid" id="pz-avatars">
            ${Array.from({ length: window.LammaIcons.AVATARS_COUNT }).map(function (_, av) {
              return `<button type="button" class="avatar-pick-btn pz-av-btn ${draftAvatar === av ? "active" : ""}" data-pz-av="${av}" aria-label="صورة">${window.LammaIcons.playerAvatar(av, draftColor, 40)}</button>`;
            }).join("")}
          </div>
        </div>

        <button type="button" class="pill-btn gold-pill full-w pz-done-btn" id="pz-done">انتهاء ✅</button>
      </div>`;

    document.body.appendChild(overlay);
    activeZoomOverlay = overlay;

    const sheet = overlay.querySelector("#player-zoom-sheet");
    const avatarBig = overlay.querySelector("#pz-avatar-big");
    const liveName = overlay.querySelector("#pz-live-name");
    const nameInput = overlay.querySelector("#pz-name-input");

    function refreshPreview() {
      sheet.style.setProperty("--pz-color", draftColor);
      avatarBig.style.background = draftColor;
      avatarBig.innerHTML = window.LammaIcons.playerAvatar(draftAvatar, draftColor, 112);
      liveName.textContent = (draftName || "").trim() || ("لاعب " + (idx + 1));
      overlay.querySelectorAll("[data-pz-col]").forEach(function (b) {
        b.classList.toggle("active", b.dataset.pzCol === draftColor);
      });
      overlay.querySelectorAll("[data-pz-av]").forEach(function (b) {
        const av = Number(b.dataset.pzAv);
        b.classList.toggle("active", av === draftAvatar);
        b.innerHTML = window.LammaIcons.playerAvatar(av, draftColor, 40);
      });
    }

    // Expand animation starting from the clicked player card rect!
    if (srcRect && sheet) {
      const sheetRect = sheet.getBoundingClientRect();
      const dx = (srcRect.left + srcRect.width / 2) - (sheetRect.left + sheetRect.width / 2);
      const dy = (srcRect.top + srcRect.height / 2) - (sheetRect.top + sheetRect.height / 2);
      const sx = Math.max(0.28, Math.min(1, srcRect.width / Math.max(sheetRect.width, 1)));
      const sy = Math.max(0.14, Math.min(1, srcRect.height / Math.max(sheetRect.height, 1)));

      sheet.style.transition = "none";
      sheet.style.transform = "translate3d(" + dx.toFixed(1) + "px, " + dy.toFixed(1) + "px, 0) scale(" + sx.toFixed(3) + ", " + sy.toFixed(3) + ")";
      sheet.style.opacity = "0.55";
      void sheet.offsetWidth;
      sheet.style.transition = "transform 420ms cubic-bezier(0.22, 1.12, 0.36, 1), opacity 280ms ease";
      sheet.style.transform = "translate3d(0, 0, 0) scale(1, 1)";
      sheet.style.opacity = "1";
    }

    nameInput.oninput = function () {
      draftName = nameInput.value;
      liveName.textContent = draftName.trim() || ("لاعب " + (idx + 1));
    };

    overlay.querySelectorAll("[data-pz-col]").forEach(function (btn) {
      btn.onclick = function () {
        window.LammaAudio.click();
        draftColor = btn.dataset.pzCol;
        refreshPreview();
      };
    });

    overlay.querySelectorAll("[data-pz-av]").forEach(function (btn) {
      btn.onclick = function () {
        window.LammaAudio.click();
        draftAvatar = Number(btn.dataset.pzAv);
        refreshPreview();
      };
    });

    let closing = false;
    function flyBackAndClose(commit, deleted) {
      if (closing) return;
      closing = true;
      if (commit && !deleted) {
        draftPlayers[idx] = Object.assign({}, draftPlayers[idx], {
          name: (draftName || "").trim() || ("لاعب " + (idx + 1)),
          color: draftColor,
          avatarId: draftAvatar,
        });
        window.LammaAudio.correct();
        renderPlayersEditor(null);
      } else if (deleted) {
        draftPlayers.splice(idx, 1);
        window.LammaAudio.wrong();
        renderPlayersEditor(null);
      } else {
        window.LammaAudio.flip();
      }

      overlay.classList.add("is-closing");
      const targetEl = !deleted
        ? document.querySelector('#players-editor-list [data-pcard-idx="' + idx + '"]')
        : null;

      if (targetEl && sheet) {
        const sRect = sheet.getBoundingClientRect();
        const tRect = targetEl.getBoundingClientRect();
        const dx = (tRect.left + tRect.width / 2) - (sRect.left + sRect.width / 2);
        const dy = (tRect.top + tRect.height / 2) - (sRect.top + sRect.height / 2);
        const sx = Math.max(0.24, Math.min(1, tRect.width / Math.max(sRect.width, 1)));
        const sy = Math.max(0.12, Math.min(1, tRect.height / Math.max(sRect.height, 1)));

        sheet.style.transition = "transform 380ms cubic-bezier(0.32, 0.04, 0.36, 1), opacity 340ms ease";
        sheet.style.transform = "translate3d(" + dx.toFixed(1) + "px, " + dy.toFixed(1) + "px, 0) scale(" + sx.toFixed(3) + ", " + sy.toFixed(3) + ")";
        sheet.style.opacity = "0.25";
      } else if (sheet) {
        sheet.style.transition = "transform 280ms ease, opacity 260ms ease";
        sheet.style.transform = "scale(0.84)";
        sheet.style.opacity = "0";
      }

      zoomTimers.push(setTimeout(function () {
        clearPlayerZoom();
        if (commit && !deleted) renderPlayersEditor(idx);
      }, 390));
    }

    overlay.querySelector("#pz-done").onclick = function () { flyBackAndClose(true, false); };
    overlay.querySelector("#pz-delete").onclick = function () {
      if (draftPlayers.length <= 2) return;
      flyBackAndClose(false, true);
    };
    overlay.querySelector(".player-zoom-backdrop").onclick = function () { flyBackAndClose(true, false); };
  }

  function closePlayersModal() {
    clearPlayerZoom();
    $("players-modal").classList.add("hidden");
  }

  function savePlayersModal() {
    const cleaned = draftPlayers.map(function (p, i) {
      const name = String(p.name || "").trim();
      return Object.assign({}, p, { name: name || "لاعب " + (i + 1) });
    });
    window.LammaStore.setPlayers(cleaned);
    window.LammaAudio.correct();
    closePlayersModal();
    renderHub();
    showToast("تحفظوا اللاعبين ✅");
  }

  /* ==================== INTERACTIVE HANDS-ON TUTORIAL ==================== */
  function openTutorial(gameId) {
    const data = window.LAMMA_TUTORIALS[gameId];
    if (!data) return;
    if (activeGame && activeGame.pause) activeGame.pause();
    if (window.LammaInteractiveTut) window.LammaInteractiveTut.destroy();
    tutorialState = { open: true, gameId: gameId, stepIdx: 0 };
    $("tutorial-skip-checkbox").checked = window.LammaStore.isTutorialSkipped(gameId);
    const card = document.querySelector("#tutorial-modal .tutorial-card");
    if (card) card.setAttribute("data-tut-theme", gameId);
    $("tutorial-modal").classList.remove("hidden");
    window.LammaAudio.click();
    renderTutorialSlide();
  }

  function closeTutorial() {
    if (window.LammaInteractiveTut) window.LammaInteractiveTut.destroy();
    if (window.LammaVoice) window.LammaVoice.stop();
    $("tutorial-modal").classList.add("hidden");
    tutorialState.open = false;
    if (activeGame && activeGame.resume) activeGame.resume();
  }

  function renderTutorialVoiceBar(step) {
    const bar = $("tutorial-voice-bar");
    if (!bar || !window.LammaVoice) return;
    const esc = window.LammaStore.escapeHtml;
    const chars = window.LammaVoice.CHARACTERS;
    const activeChar = window.LammaVoice.getSelectedCharacter();
    const voiceOn = window.LammaStore.getSettings().voiceEnabled !== false;
    const speaking = window.LammaVoice.isSpeaking();

    bar.innerHTML = `
      <div class="tut-chars-strip">
        ${chars.map(function (c) {
          const isAct = c.id === activeChar.id;
          return `
            <button type="button" class="tut-char-btn ${isAct ? "is-active" : ""}" data-vchar="${c.id}" style="--vc-color:${c.color}" title="${esc(c.name)} — ${esc(c.tag)}" aria-label="${esc(c.name)}">
              ${window.LammaIcons.playerAvatar(c.avatarId, c.color, 34)}
              <span>${esc(c.name.split(" ")[0])}</span>
            </button>`;
        }).join("")}
      </div>
      <div class="tut-voice-actions">
        <span class="tut-eq ${speaking ? "is-speaking" : ""}" aria-hidden="true"><i></i><i></i><i></i></span>
        <button type="button" class="tut-voice-mini-btn" id="btn-tut-replay-voice" aria-label="إعادة قراءة الشرح">↻</button>
        <button type="button" class="tut-voice-mini-btn ${voiceOn ? "" : "is-muted"}" id="btn-tut-toggle-voice" aria-label="تشغيل أو كتم الصوت">${voiceOn ? "🔊" : "🔇"}</button>
      </div>`;

    bar.querySelectorAll("[data-vchar]").forEach(function (btn) {
      btn.onclick = function () {
        const cid = btn.dataset.vchar;
        window.LammaStore.setVoiceCharacter(cid);
        renderTutorialVoiceBar(step);
        if (window.LammaStore.getSettings().soundEnabled !== false) {
          window.LammaVoice.speak(step.voiceText || step.prompt, cid, { force: true });
        }
      };
    });

    const replayBtn = bar.querySelector("#btn-tut-replay-voice");
    if (replayBtn) {
      replayBtn.onclick = function () {
        if (window.LammaStore.getSettings().soundEnabled === false) {
          showToast("الصوت العام مكتوم — فعّلو من الفوق 🔇");
          return;
        }
        window.LammaVoice.speak(step.voiceText || step.prompt, null, { force: true });
      };
    }

    const muteBtn = bar.querySelector("#btn-tut-toggle-voice");
    if (muteBtn) {
      muteBtn.onclick = function () {
        const on = window.LammaStore.toggleVoice();
        if (!on) window.LammaVoice.stop();
        else window.LammaVoice.speak(step.voiceText || step.prompt, null, { force: true });
        renderTutorialVoiceBar(step);
        showToast(on ? "صوت الراوي مفعّل 🔊" : "صوت الراوي مكتوم 🔇");
      };
    }
  }

  function renderTutorialSlide() {
    const esc = window.LammaStore.escapeHtml;
    const data = window.LAMMA_TUTORIALS[tutorialState.gameId];
    const step = data.steps[tutorialState.stepIdx];
    const total = data.steps.length;

    $("tutorial-game-badge").textContent = data.title + (step.badge ? " • " + step.badge : "");
    $("tutorial-step-heading").textContent = step.heading;
    $("tutorial-step-counter").textContent = (tutorialState.stepIdx + 1) + " / " + total;
    $("btn-tut-prev").disabled = tutorialState.stepIdx === 0;
    $("btn-tut-next").textContent = tutorialState.stepIdx === total - 1 ? "فهمت، العب! ▶" : "التالي";

    $("tutorial-progress-dots").innerHTML = data.steps.map(function (_, i) {
      const cls = i === tutorialState.stepIdx ? "active" : (i < tutorialState.stepIdx ? "done" : "");
      return `<button type="button" class="tut-dot ${cls}" data-tut-dot="${i}" aria-label="الخطوة ${i + 1}"></button>`;
    }).join("");
    $("tutorial-progress-dots").querySelectorAll("[data-tut-dot]").forEach(function (dot) {
      dot.onclick = function () {
        tutorialState.stepIdx = Number(dot.dataset.tutDot);
        window.LammaAudio.click();
        renderTutorialSlide();
      };
    });

    if (window.LammaVoice) {
      window.LammaVoice.onStateChange(function (isSpk) {
        const eq = document.querySelector("#tutorial-voice-bar .tut-eq");
        if (eq) eq.classList.toggle("is-speaking", isSpk);
      });
    }
    renderTutorialVoiceBar(step);

    const bodyEl = $("tutorial-slide-body");
    bodyEl.innerHTML = `
      <div class="it-prompt-bar">${esc(step.prompt)}</div>
      <div class="it-playground-slot" id="it-playground-slot"></div>`;
    if (window.LammaInteractiveTut) {
      window.LammaInteractiveTut.mount(step.id, $("it-playground-slot"));
    }

    if (window.LammaVoice && window.LammaVoice.isVoiceEnabled() && step.voiceText) {
      setTimeout(function () {
        if (tutorialState.open) {
          window.LammaVoice.speak(step.voiceText);
        }
      }, 160);
    }
  }

  /* ==================== CONFIRM DIALOG ==================== */
  function openConfirm(title, message, onOk) {
    $("confirm-title").textContent = title;
    $("confirm-message").textContent = message;
    confirmCallback = onOk;
    $("confirm-modal").classList.remove("hidden");
  }

  function closeConfirm() {
    $("confirm-modal").classList.add("hidden");
    confirmCallback = null;
  }

  /* ==================== MEME SOUNDBOARD MODAL ==================== */
  function openMemeModal() {
    window.LammaAudio.click();
    renderMemeModal();
    $("meme-modal").classList.remove("hidden");
  }

  function closeMemeModal() {
    window.LammaAudio.stopAllMemes();
    $("meme-modal").classList.add("hidden");
  }

  function renderMemeModal() {
    const s = window.LammaStore.getSettings();
    const esc = window.LammaStore.escapeHtml;
    const on = s.memeSoundsEnabled !== false;
    const btn = $("btn-meme-toggle");
    const lbl = $("meme-status-label");
    if (btn) {
      btn.textContent = on ? "مفعّلة 🔊" : "مكتومة 🔇";
      btn.className = "pill-btn " + (on ? "teal-pill" : "danger-outline-pill");
    }
    if (lbl) {
      lbl.textContent = !s.soundEnabled
        ? "الصوت العام مكتوم — شغّلو باش تسمع الميمز"
        : (on ? "مفعّلة — تشتغل تلقائياً حسب الانطباع" : "مكتومة داخل الألعاب (يشتغل صوت خفيف بديل)");
    }

    const grid = $("meme-pads-grid");
    if (!grid || !window.LammaAudio.MEME_CATALOG) return;
    grid.innerHTML = window.LammaAudio.MEME_CATALOG.map(function (m) {
      return `
        <button type="button" class="meme-pad" data-meme-key="${esc(m.key)}" style="--pad-color:${m.color};--pad-soft:${m.soft};">
          <span class="meme-pad-emoji">${m.emoji}</span>
          <strong class="meme-pad-label">${esc(m.label)}</strong>
          <span class="meme-pad-mood">${esc(m.mood)}</span>
          <small class="meme-pad-hint">${esc(m.hint)}</small>
        </button>`;
    }).join("");

    grid.querySelectorAll("[data-meme-key]").forEach(function (pad) {
      pad.onclick = function () {
        if (!window.LammaStore.getSettings().soundEnabled) {
          showToast("الصوت العام مكتوم — فعّلو من الفوق 🔇");
          return;
        }
        pad.classList.remove("is-playing");
        void pad.offsetWidth;
        pad.classList.add("is-playing");
        window.LammaAudio.meme(pad.dataset.memeKey, null, { force: true });
        setTimeout(function () { pad.classList.remove("is-playing"); }, 450);
      };
    });
  }

  /* ==================== ANIMATED BACKGROUND THEMES ==================== */
  const BG_THEMES = [
    {
      id: "classic",
      name: "زليج كلاسيك",
      tag: "القديمة • هادئة",
      swatch: "linear-gradient(135deg, #FFF4D6 0%, #FBF6EC 55%, #E7D2B0 100%)",
    },
    {
      id: "sunset",
      name: "غروب سيدي بو سعيد",
      tag: "متحركة • دافئة",
      swatch: "linear-gradient(135deg, #FFB58A 0%, #FFE09E 48%, #7ED0D6 100%)",
    },
    {
      id: "aurora",
      name: "ليل قرطاج الساحر",
      tag: "متحركة • حيوية",
      swatch: "linear-gradient(135deg, #1E3A8A 0%, #6D28D9 52%, #0F766E 100%)",
    },
    {
      id: "oasis",
      name: "واحة الجريد المشرقة",
      tag: "متحركة • منعشة",
      swatch: "linear-gradient(135deg, #6EE7B7 0%, #67E8F9 52%, #FDE68A 100%)",
    },
  ];

  function applyBgTheme(themeId) {
    const valid = BG_THEMES.some(function (t) { return t.id === themeId; }) ? themeId : "classic";
    document.body.setAttribute("data-bg-theme", valid);
  }

  function openThemeModal() {
    window.LammaAudio.click();
    renderThemeModal();
    $("theme-modal").classList.remove("hidden");
  }

  function closeThemeModal() {
    $("theme-modal").classList.add("hidden");
  }

  function renderThemeModal() {
    const current = window.LammaStore.getSettings().bgTheme || "classic";
    const esc = window.LammaStore.escapeHtml;
    const grid = $("theme-swatches-grid");
    if (!grid) return;
    grid.innerHTML = BG_THEMES.map(function (t) {
      const act = t.id === current;
      return `
        <button type="button" class="theme-card-btn ${act ? "is-active" : ""}" data-theme-pick="${t.id}">
          <div class="theme-preview-orb preview-${t.id}" style="background:${t.swatch}">
            ${act ? `<span class="theme-check-badge">✓</span>` : ""}
          </div>
          <strong>${esc(t.name)}</strong>
          <small>${esc(t.tag)}</small>
        </button>`;
    }).join("");

    grid.querySelectorAll("[data-theme-pick]").forEach(function (btn) {
      btn.onclick = function () {
        const picked = btn.dataset.themePick;
        window.LammaStore.setBgTheme(picked);
        applyBgTheme(picked);
        window.LammaAudio.reveal();
        renderThemeModal();
        showToast("تم تطبيق الخلفية الجديدة 🎨");
      };
    });
  }

  /* ==================== SETTINGS & CUSTOMIZATION MODAL ==================== */
  function applyUiMode(mode) {
    const valid = mode === "dark" ? "dark" : "light";
    document.body.setAttribute("data-ui-mode", valid);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", valid === "light" ? "#FAF5EA" : "#120E0C");
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.setSystemBars === "function") {
        window.AndroidBridge.setSystemBars(valid === "dark");
      }
    } catch (_) {}
  }

  function applyReducedMotion(on) {
    document.body.classList.toggle("reduced-motion", Boolean(on));
  }

  function openSettingsModal() {
    window.LammaAudio.click();
    renderSettingsModal();
    $("settings-modal").classList.remove("hidden");
  }

  function closeSettingsModal() {
    $("settings-modal").classList.add("hidden");
  }

  function renderSettingsModal() {
    const s = window.LammaStore.getSettings();
    const uiMode = s.uiMode === "dark" ? "dark" : "light";
    const sfxPct = Math.round((s.sfxVolume !== undefined ? s.sfxVolume : 0.9) * 100);
    const memePct = Math.round((s.memeVolume !== undefined ? s.memeVolume : 0.92) * 100);
    const freq = s.memeFrequency || "balanced";
    const reduced = Boolean(s.reducedMotion);
    const body = $("settings-modal-body");
    if (!body) return;

    body.innerHTML = `
      <div class="setting-group">
        <span class="setting-label">💎 مظهر التصميم</span>
        <div class="option-grid ui-mode-grid">
          <button type="button" class="option-chip gold-sel ${uiMode === "light" ? "selected" : ""}" data-uimode="light">☀️ أبيض ملكي فخم</button>
          <button type="button" class="option-chip ${uiMode === "dark" ? "selected" : ""}" data-uimode="dark">🌙 أسود مخملي (السابق)</button>
        </div>
      </div>

      <div class="setting-group">
        <div class="setting-row-head">
          <strong class="setting-label">🔊 صوت المؤثرات والأزرار</strong>
          <span class="mini-badge" id="lbl-sfx-pct">${sfxPct}%</span>
        </div>
        <input type="range" id="rng-sfx-vol" class="lamma-slider" min="0" max="100" step="5" value="${sfxPct}" aria-label="مستوى صوت المؤثرات" />
      </div>

      <div class="setting-group">
        <div class="setting-row-head">
          <strong class="setting-label">😂 صوت الميمز والمونتاج</strong>
          <span class="mini-badge" id="lbl-meme-pct">${memePct}%</span>
        </div>
        <input type="range" id="rng-meme-vol" class="lamma-slider" min="0" max="100" step="5" value="${memePct}" aria-label="مستوى صوت الميمز" />
      </div>

      <div class="setting-group">
        <span class="setting-label">🎭 وتيرة ظهور صور الميمز</span>
        <div class="option-grid three-cols">
          <button type="button" class="option-chip ${freq === "rare" ? "selected" : ""}" data-mfreq="rare">نادر</button>
          <button type="button" class="option-chip gold-sel ${freq === "balanced" ? "selected" : ""}" data-mfreq="balanced">متوازن</button>
          <button type="button" class="option-chip ${freq === "often" ? "selected" : ""}" data-mfreq="often">كثير</button>
        </div>
      </div>

      <div class="setting-toggle-row">
        <div>
          <strong class="setting-label">✨ تقليل الحركة (وضع هادئ)</strong>
          <small class="muted-text">يخفّف المؤثرات والانتقالات للهواتف الضعيفة أو للراحة</small>
        </div>
        <button type="button" id="btn-toggle-reduced" class="pill-btn ${reduced ? "teal-pill" : "teal-outline-pill"}">${reduced ? "مفعّل" : "موقف"}</button>
      </div>`;

    const sfxInput = body.querySelector("#rng-sfx-vol");
    if (sfxInput) {
      sfxInput.oninput = function () {
        const pct = Number(sfxInput.value);
        window.LammaStore.setSfxVolume(pct / 100);
        const lbl = body.querySelector("#lbl-sfx-pct");
        if (lbl) lbl.textContent = pct + "%";
      };
      sfxInput.onchange = function () { window.LammaAudio.click(); };
    }
    const memeInput = body.querySelector("#rng-meme-vol");
    if (memeInput) {
      memeInput.oninput = function () {
        const pct = Number(memeInput.value);
        window.LammaStore.setMemeVolume(pct / 100);
        const lbl = body.querySelector("#lbl-meme-pct");
        if (lbl) lbl.textContent = pct + "%";
      };
    }
    body.querySelectorAll("[data-uimode]").forEach(function (btn) {
      btn.onclick = function () {
        const picked = btn.dataset.uimode === "dark" ? "dark" : "light";
        window.LammaStore.setUiMode(picked);
        applyUiMode(picked);
        window.LammaAudio.reveal();
        renderSettingsModal();
        showToast(picked === "light" ? "تم تفعيل التصميم الأبيض الملكي ☀️" : "تم تفعيل التصميم الأسود المخملي 🌙");
      };
    });
    body.querySelectorAll("[data-mfreq]").forEach(function (btn) {
      btn.onclick = function () {
        window.LammaAudio.click();
        window.LammaStore.setMemeFrequency(btn.dataset.mfreq);
        renderSettingsModal();
      };
    });
    const redBtn = body.querySelector("#btn-toggle-reduced");
    if (redBtn) {
      redBtn.onclick = function () {
        const on = window.LammaStore.toggleReducedMotion();
        applyReducedMotion(on);
        window.LammaAudio.click();
        renderSettingsModal();
        showToast(on ? "تم تفعيل الوضع الهادئ ✨" : "الحركات الكاملة مفعّلة");
      };
    }
  }

  /* ==================== TOURNAMENT MODE (سهرة متكاملة) ==================== */
  function resetTournament() {
    tournamentState = { active: false, games: [], gameIdx: 0, playerIds: [], scores: {} };
    updateTournBanner();
  }

  function updateTournBanner() {
    const el = $("tourn-banner");
    if (!el) return;
    if (!tournamentState.active) {
      el.classList.add("hidden");
      el.innerHTML = "";
      return;
    }
    const esc = window.LammaStore.escapeHtml;
    const total = tournamentState.games.length;
    const idx = Math.min(tournamentState.gameIdx + 1, total);
    const ranked = tournamentState.playerIds
      .map(function (id) { return { p: window.LammaStore.getPlayer(id), pts: tournamentState.scores[id] || 0 }; })
      .sort(function (a, b) { return b.pts - a.pts; });
    const leader = ranked[0];
    el.classList.remove("hidden");
    el.innerHTML = `
      <span class="tourn-prog-pill">🏆 السهرة: لعبة ${idx} من ${total}</span>
      ${leader ? `<span class="tourn-leader-pill">المتصدر: <strong>${esc(leader.p.name)}</strong> (${leader.pts} ن)</span>` : ""}`;
  }

  function handleTournamentResult(gameId, ptsMap, participantIds) {
    if (!tournamentState.active) return;
    if (ptsMap && typeof ptsMap === "object") {
      Object.keys(ptsMap).forEach(function (pid) {
        if (tournamentState.scores[pid] === undefined) tournamentState.scores[pid] = 0;
        tournamentState.scores[pid] += Number(ptsMap[pid]) || 0;
      });
    }
    if (Array.isArray(participantIds)) {
      participantIds.forEach(function (pid) {
        if (tournamentState.scores[pid] === undefined) tournamentState.scores[pid] = 0;
      });
    }
    updateTournBanner();
  }

  function advanceTournamentGame() {
    if (!tournamentState.active) return;
    window.LammaAudio.stopAllMemes();
    if (window.LammaMontage) window.LammaMontage.hide();
    if (tournamentState.gameIdx + 1 < tournamentState.games.length) {
      tournamentState.gameIdx += 1;
      const nextId = tournamentState.games[tournamentState.gameIdx];
      openGame(nextId);
    } else {
      showTournamentPodium();
    }
  }

  function openTournamentModal() {
    window.LammaAudio.click();
    const players = window.LammaStore.getPlayers();
    tournDraft.playerIds = players.slice(0, Math.min(players.length, 6)).map(function (p) { return p.id; });
    if (tournDraft.games.length < 2) tournDraft.games = ["outloop", "food", "quiz"];
    $("tourn-modal-badge").textContent = "بطولة اللمة 🏆";
    $("tourn-modal-title").textContent = "إعداد السهرة المتكاملة";
    renderTournamentSetup();
    $("tournament-modal").classList.remove("hidden");
  }

  function closeTournamentModal() {
    $("tournament-modal").classList.add("hidden");
  }

  function renderTournamentSetup() {
    const esc = window.LammaStore.escapeHtml;
    const players = window.LammaStore.getPlayers();
    const body = $("tournament-modal-body");
    if (!body) return;
    const validGames = tournDraft.games.length >= 2;
    const validPlayers = tournDraft.playerIds.length >= 2;

    body.innerHTML = `
      <div>
        <span class="setup-group-label">1. اختار الألعاب (${tournDraft.games.length} / 5) — على الأقل لعبتين</span>
        <div class="tourn-games-pick">
          ${GAMES_CATALOG.map(function (g) {
            const on = tournDraft.games.includes(g.id);
            const order = on ? (tournDraft.games.indexOf(g.id) + 1) : null;
            return `
              <button type="button" class="tourn-game-chip ${on ? "is-selected" : ""}" data-tg="${g.id}">
                <span class="tg-order">${order ? order : "+"}</span>
                <span class="tg-title">${esc(g.title)}</span>
              </button>`;
          }).join("")}
        </div>
      </div>

      <div>
        <span class="setup-group-label">2. اختار المشاركين (${tournDraft.playerIds.length}) — من 2 إلى 8</span>
        <div class="option-grid">
          ${players.map(function (p) {
            const on = tournDraft.playerIds.includes(p.id);
            return `
              <button type="button" class="option-chip ${on ? "selected" : ""}" data-tp="${esc(p.id)}">
                ${window.LammaIcons.playerAvatar(p.avatarId, p.color, 24)} ${esc(p.name)}
              </button>`;
          }).join("")}
        </div>
      </div>

      <div class="modal-footer-row" style="margin-top:8px;">
        <button type="button" class="pill-btn teal-outline-pill" id="tourn-cancel">إلغاء</button>
        <button type="button" class="pill-btn gold-pill btn-lively-glow" id="tourn-start" ${validGames && validPlayers ? "" : "disabled"}>ابدأ البطولة (${tournDraft.games.length} ألعاب) 🚀</button>
      </div>`;

    body.querySelectorAll("[data-tg]").forEach(function (btn) {
      btn.onclick = function () {
        window.LammaAudio.click();
        const gid = btn.dataset.tg;
        if (tournDraft.games.includes(gid)) {
          tournDraft.games = tournDraft.games.filter(function (x) { return x !== gid; });
        } else {
          tournDraft.games.push(gid);
        }
        renderTournamentSetup();
      };
    });
    body.querySelectorAll("[data-tp]").forEach(function (btn) {
      btn.onclick = function () {
        window.LammaAudio.click();
        const pid = btn.dataset.tp;
        if (tournDraft.playerIds.includes(pid)) {
          tournDraft.playerIds = tournDraft.playerIds.filter(function (x) { return x !== pid; });
        } else {
          tournDraft.playerIds.push(pid);
        }
        renderTournamentSetup();
      };
    });
    const cancelBtn = body.querySelector("#tourn-cancel");
    if (cancelBtn) cancelBtn.onclick = closeTournamentModal;
    const startBtn = body.querySelector("#tourn-start");
    if (startBtn) {
      startBtn.onclick = function () {
        if (tournDraft.games.length < 2 || tournDraft.playerIds.length < 2) return;
        const scores = {};
        tournDraft.playerIds.forEach(function (id) { scores[id] = 0; });
        tournamentState = {
          active: true,
          games: tournDraft.games.slice(),
          gameIdx: 0,
          playerIds: tournDraft.playerIds.slice(),
          scores: scores,
        };
        closeTournamentModal();
        window.LammaAudio.meme("round_start", "win");
        openGame(tournamentState.games[0]);
      };
    }
  }

  function showTournamentPodium() {
    const esc = window.LammaStore.escapeHtml;
    const ranked = tournamentState.playerIds
      .map(function (id) {
        return { p: window.LammaStore.getPlayer(id), pts: tournamentState.scores[id] || 0 };
      })
      .sort(function (a, b) { return b.pts - a.pts; });

    // Award bonus crown win to overall tournament champion
    if (ranked.length > 0 && ranked[0].pts > 0) {
      const topPts = ranked[0].pts;
      const champs = ranked.filter(function (x) { return x.pts === topPts; }).map(function (x) { return x.p.id; });
      window.LammaStore.addWins(champs, 1);
    }

    const first = ranked[0] || null;
    const second = ranked[1] || null;
    const third = ranked[2] || null;

    resetTournament();
    if (activeGame && activeGame.destroy) activeGame.destroy();
    activeGame = null;
    activeGameId = null;
    $("game-stage").innerHTML = "";
    $("game-view").removeAttribute("data-theme");
    $("game-view").classList.remove("active");
    $("hub-view").classList.add("active");
    renderHub();

    $("tourn-modal-badge").textContent = "نهاية السهرة 🎉";
    $("tourn-modal-title").textContent = "منصة التتويج";

    function colHtml(entry, cls, medal, rankNum) {
      if (!entry) return "";
      return `
        <div class="podium-col ${cls}">
          <div class="podium-avatar">${window.LammaIcons.playerAvatar(entry.p.avatarId, entry.p.color, cls === "p1" ? 64 : 50)}</div>
          <span class="podium-medal">${medal}</span>
          <strong class="podium-name">${esc(entry.p.name)}</strong>
          <span class="podium-pts">${entry.pts} نقطة</span>
          <div class="podium-block">${rankNum}</div>
        </div>`;
    }

    const body = $("tournament-modal-body");
    body.innerHTML = `
      <div class="tourn-podium">
        ${colHtml(second, "p2", "🥈", 2)}
        ${colHtml(first, "p1", "🥇", 1)}
        ${colHtml(third, "p3", "🥉", 3)}
      </div>
      ${ranked.length > 3 ? `
        <div class="tourn-rest-list">
          ${ranked.slice(3).map(function (r, idx) {
            return `
              <div class="score-row">
                <span class="rank-badge">${idx + 4}</span>
                ${window.LammaIcons.playerAvatar(r.p.avatarId, r.p.color, 30)}
                <span class="score-row-name">${esc(r.p.name)}</span>
                <span class="score-row-wins">${r.pts} ن</span>
              </div>`;
          }).join("")}
        </div>` : ""}
      <div class="modal-footer-row" style="margin-top:10px;">
        <button type="button" class="pill-btn gold-pill full-w" id="podium-done">مبروك للبطل! رجوع للرئيسية 🏠</button>
      </div>`;

    $("tournament-modal").classList.remove("hidden");
    window.LammaAudio.meme("hee_hee", "win");
    launchConfetti();
    const doneBtn = body.querySelector("#podium-done");
    if (doneBtn) doneBtn.onclick = closeTournamentModal;
  }

  /* ==================== ANDROID HARDWARE BACK & LIFECYCLE BRIDGE ==================== */
  window.LammaApp = {
    handleBack: function () {
      if (activeZoomOverlay) {
        const doneBtn = activeZoomOverlay.querySelector("#pz-done");
        if (doneBtn) doneBtn.click();
        else clearPlayerZoom();
        return true;
      }
      if (!$("confirm-modal").classList.contains("hidden")) { closeConfirm(); return true; }
      if (!$("settings-modal").classList.contains("hidden")) { closeSettingsModal(); return true; }
      if (!$("tournament-modal").classList.contains("hidden")) { closeTournamentModal(); return true; }
      if (!$("theme-modal").classList.contains("hidden")) { closeThemeModal(); return true; }
      if (!$("meme-modal").classList.contains("hidden")) { closeMemeModal(); return true; }
      if (!$("tutorial-modal").classList.contains("hidden")) { closeTutorial(); return true; }
      if (!$("players-modal").classList.contains("hidden")) { closePlayersModal(); return true; }
      if (!$("scoreboard-drawer").classList.contains("hidden")) { closeScoreboard(); return true; }
      if (activeGame && activeGame.handleBack && activeGame.handleBack()) { return true; }
      if (activeGame) { requestGoHome(); return true; }
      if ($("games-view") && $("games-view").classList.contains("active")) { closeGamesView(); return true; }
      return false;
    },
    onAppPause: function () {
      window.LammaAudio.stopAllMemes();
      if (window.LammaMontage) window.LammaMontage.hide();
      if (window.LammaVoice) window.LammaVoice.stop();
      if (activeGame && activeGame.pause) activeGame.pause();
    },
  };

  /* ==================== BOOT ==================== */
  function bindEvents() {
    $("btn-sound-toggle").onclick = function () {
      const on = window.LammaStore.toggleSound();
      if (!on) {
        window.LammaAudio.stopAllMemes();
        if (window.LammaMontage) window.LammaMontage.hide();
        if (window.LammaVoice) window.LammaVoice.stop();
      }
      renderSoundIcons();
      if (on) window.LammaAudio.click();
      showToast(on ? "الصوت شغّال 🔊" : "الصوت مكتوم 🔇");
    };
    $("btn-game-sound").onclick = $("btn-sound-toggle").onclick;
    const openGamesBtn = $("btn-open-games");
    if (openGamesBtn) openGamesBtn.onclick = openGamesView;
    const gamesBackBtn = $("btn-games-back");
    if (gamesBackBtn) gamesBackBtn.onclick = closeGamesView;
    const gamesScoreBtn = $("btn-games-scoreboard");
    if (gamesScoreBtn) gamesScoreBtn.onclick = openScoreboard;
    const openPlayersMenuBtn = $("btn-open-players-menu");
    if (openPlayersMenuBtn) openPlayersMenuBtn.onclick = openPlayersModal;

    $("btn-bg-theme").onclick = openThemeModal;
    $("btn-close-theme").onclick = closeThemeModal;
    const setBtn = $("btn-settings");
    if (setBtn) setBtn.onclick = openSettingsModal;
    const closeSetBtn = $("btn-close-settings");
    if (closeSetBtn) closeSetBtn.onclick = closeSettingsModal;
    const tournBtn = $("btn-tournament");
    if (tournBtn) tournBtn.onclick = openTournamentModal;
    const closeTournBtn = $("btn-close-tournament");
    if (closeTournBtn) closeTournBtn.onclick = closeTournamentModal;
    $("btn-soundboard").onclick = openMemeModal;
    $("btn-close-meme").onclick = closeMemeModal;
    $("btn-meme-toggle").onclick = function () {
      const on = window.LammaStore.toggleMemeSounds();
      if (!on) window.LammaAudio.stopAllMemes();
      renderSoundIcons();
      renderMemeModal();
      window.LammaAudio.click();
      showToast(on ? "أصوات الميمز مفعّلة 😂" : "أصوات الميمز مكتومة 🔇");
    };
    $("btn-haptic-toggle").onclick = function () {
      const on = window.LammaStore.toggleVibration();
      renderSoundIcons();
      window.LammaAudio.click();
      showToast(on ? "الاهتزاز مفعّل 📳" : "الاهتزاز موقف");
    };

    $("btn-scoreboard").onclick = openScoreboard;
    $("btn-close-scoreboard").onclick = closeScoreboard;
    $("scoreboard-backdrop").onclick = closeScoreboard;
    $("btn-reset-scores").onclick = function () {
      openConfirm("تصفير الترتيب العام؟", "كل الانتصارات والأرقام القياسية باش ترجع للصفر. متأكد؟", function () {
        window.LammaStore.resetScores();
        window.LammaAudio.alarm();
        closeScoreboard();
        renderHub();
        showToast("تصفّرت النقاط الكل.");
      });
    };

    $("btn-manage-players").onclick = openPlayersModal;
    $("btn-close-players").onclick = closePlayersModal;
    $("btn-add-player").onclick = function () {
      if (draftPlayers.length >= 8) return;
      window.LammaAudio.click();
      const idx = draftPlayers.length;
      draftPlayers.push({
        id: window.LammaStore.uid(),
        name: "لاعب " + (idx + 1),
        avatarId: idx % window.LammaIcons.AVATARS_COUNT,
        color: window.LammaStore.PLAYER_COLORS[idx % window.LammaStore.PLAYER_COLORS.length],
        wins: 0,
        gameWins: {},
      });
      renderPlayersEditor();
    };
    $("btn-save-players").onclick = savePlayersModal;

    $("btn-game-back").onclick = function () { requestGoHome(); };
    $("btn-game-help").onclick = function () { if (activeGameId) openTutorial(activeGameId); };

    $("btn-close-tutorial").onclick = closeTutorial;
    $("tutorial-skip-checkbox").onchange = function (e) {
      if (tutorialState.gameId) window.LammaStore.setTutorialSkipped(tutorialState.gameId, e.target.checked);
    };
    $("btn-tut-prev").onclick = function () {
      if (tutorialState.stepIdx > 0) {
        tutorialState.stepIdx -= 1;
        window.LammaAudio.click();
        renderTutorialSlide();
      }
    };
    $("btn-tut-next").onclick = function () {
      const data = window.LAMMA_TUTORIALS[tutorialState.gameId];
      if (!data) return;
      if (tutorialState.stepIdx < data.steps.length - 1) {
        tutorialState.stepIdx += 1;
        window.LammaAudio.click();
        renderTutorialSlide();
      } else {
        closeTutorial();
      }
    };

    $("btn-confirm-cancel").onclick = closeConfirm;
    $("btn-confirm-ok").onclick = function () {
      const cb = confirmCallback;
      closeConfirm();
      if (cb) cb();
    };
  }

  document.addEventListener("DOMContentLoaded", function () {
    const s = window.LammaStore.getSettings();
    applyUiMode(s.uiMode || "light");
    applyBgTheme(s.bgTheme || "classic");
    applyReducedMotion(Boolean(s.reducedMotion));
    bindEvents();
    renderHub();
  });
})();
