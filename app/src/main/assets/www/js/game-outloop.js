/* Game 1: برا السالفة (Tunisian Out of the Loop) — 3–8 Players, Pass & Play */
window.LammaGames = window.LammaGames || {};

window.LammaGames.outloop = (function () {
  let root = null;
  let api = null;
  let timerId = null;
  let guessTimerId = null;
  let spotlightTimerIds = [];
  let spotlightOverlay = null;
  let spotlightActive = false;
  let paused = false;
  let starterOffset = 0;

  let st = null;

  function clearSpotlight() {
    spotlightTimerIds.forEach(function (id) { clearTimeout(id); });
    spotlightTimerIds = [];
    if (spotlightOverlay && spotlightOverlay.parentNode) {
      spotlightOverlay.parentNode.removeChild(spotlightOverlay);
    }
    spotlightOverlay = null;
    spotlightActive = false;
    if (root) {
      root.querySelectorAll("[data-outsider-target]").forEach(function (el) {
        el.style.visibility = "";
      });
    }
  }

  function clearTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    if (guessTimerId) {
      clearTimeout(guessTimerId);
      guessTimerId = null;
    }
  }

  function scheduleSpotlight(fn, ms) {
    const id = setTimeout(fn, ms);
    spotlightTimerIds.push(id);
    return id;
  }

  function resetSetup() {
    clearTimer();
    clearSpotlight();
    const allPlayers = window.LammaStore.getPlayers();
    const initialIds = allPlayers.slice(0, Math.min(allPlayers.length, 6)).map(function (p) { return p.id; });
    st = {
      phase: "setup",
      setupStep: 0,
      setupDir: "next",
      selectedIds: initialIds,
      categoryId: "random",
      discussionSec: 90,
      blitzEnabled: true,
      partnerEnabled: false,
      detectiveEnabled: false,
      // runtime
      activePlayers: [],
      category: null,
      secretWord: "",
      outsiderId: "",
      partnerId: null,
      detectiveId: null,
      detectiveUsed: false,
      detectivePeekResult: null,
      startingIdx: 0,
      revealIdx: 0,
      revealed: false,
      timeLeft: 0,
      blitzUsed: false,
      blitzActive: false,
      blitzLeft: 15,
      voteIdx: 0,
      voteChoice: null,
      votes: {},
      isRevote: false,
      tiedIds: [],
      caughtOutsider: false,
      guessChoices: [],
      guessedWord: null,
      resultSummary: null,
    };
    render();
  }

  function startTimer(onDone) {
    clearTimer();
    timerId = setInterval(function () {
      if (paused) return;
      if (st.phase === "discuss") {
        if (st.blitzActive) {
          st.blitzLeft -= 1;
          if (st.blitzLeft <= 5 && st.blitzLeft > 0) window.LammaAudio.tick();
          if (st.blitzLeft <= 0) {
            window.LammaAudio.alarm();
            st.blitzActive = false;
          }
        } else {
          st.timeLeft -= 1;
          if (st.timeLeft <= 5 && st.timeLeft > 0) window.LammaAudio.tick();
          if (st.timeLeft <= 0) {
            window.LammaAudio.alarm();
            clearTimer();
            if (onDone) onDone();
          }
        }
        updateTimerDom();
      } else if (st.phase === "tiebreak") {
        st.timeLeft -= 1;
        if (st.timeLeft <= 5 && st.timeLeft > 0) window.LammaAudio.tick();
        if (st.timeLeft <= 0) {
          window.LammaAudio.alarm();
          clearTimer();
          if (onDone) onDone();
        }
        updateTimerDom();
      }
    }, 1000);
  }

  function updateTimerDom() {
    if (!root) return;
    const el = root.querySelector("#ol-timer-pill");
    if (!el) return;
    const sec = st.blitzActive ? st.blitzLeft : st.timeLeft;
    el.textContent = (st.blitzActive ? "⚡ سؤال سريع: " : "⏱️ ") + window.LammaStore.formatTime(sec);
    el.classList.toggle("urgent", sec <= 10 || st.blitzActive);
    const wrap = root.querySelector("#ol-timer-wrap");
    if (wrap) {
      wrap.classList.toggle("is-urgent", sec <= 10 || st.blitzActive);
      wrap.classList.toggle("blitz-glow", st.blitzActive);
    }
  }

  function showOutsiderSpotlight(mode, onLand) {
    clearSpotlight();
    const outsider = window.LammaStore.getPlayer(st.outsiderId);
    if (!outsider || !root) {
      if (onLand) onLand();
      return;
    }

    const esc = window.LammaStore.escapeHtml;
    const icons = window.LammaIcons;
    const isCaught = mode === "caught";
    const targetEl = root.querySelector("[data-outsider-target]");
    if (targetEl) {
      targetEl.style.visibility = "hidden";
    }

    const playersList = (st.activePlayers && st.activePlayers.length > 0)
      ? st.activePlayers
      : [outsider];
    const count = playersList.length;
    const radiusPx = Math.max(108, Math.min(132, Math.floor(Math.min(window.innerWidth, window.innerHeight) * 0.31)));

    const orbitNodesHtml = playersList.map(function (pl, i) {
      const angleDeg = (360 / count) * i - 90;
      return `
        <div class="ol-orbit-slot" style="--angle:${angleDeg}deg;--radius:${radiusPx}px;">
          <div class="ol-orbit-counter">
            <div class="ol-orbit-avatar" style="background:${pl.color}">
              ${icons.playerAvatar(pl.avatarId, pl.color, 52)}
            </div>
            <span class="ol-orbit-name">${esc(pl.name)}</span>
          </div>
        </div>`;
    }).join("");

    const stickerImg = isCaught ? "images/memes/meme_suspect.jpg" : "images/memes/meme_smug.jpg";

    spotlightActive = true;
    const overlay = document.createElement("div");
    overlay.id = "ol-spotlight-overlay";
    overlay.className = "ol-spotlight-overlay is-suspense " + (isCaught ? "is-caught" : "is-escaped");
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.innerHTML = `
      <div class="spotlight-backdrop"></div>
      <div class="spotlight-aurora" aria-hidden="true"></div>
      <div class="spotlight-rays" aria-hidden="true"></div>
      <div class="spotlight-flash" aria-hidden="true"></div>
      <div class="spotlight-orbs" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>

      <!-- Phase 1: 5-Second Circular Suspense Carousel -->
      <div class="ol-suspense-stage" id="ol-suspense-stage">
        <div class="ol-suspense-chip">🔍 لحظة الحقيقة...</div>
        <div class="ol-orbit-arena" style="--arena:${(radiusPx * 2 + 84)}px;">
          <div class="ol-orbit-track"></div>
          <div class="ol-orbit-ring">${orbitNodesHtml}</div>
          <div class="ol-suspense-core">
            <span class="ol-suspense-q">؟</span>
            <span class="ol-suspense-count" id="ol-suspense-count">5</span>
          </div>
        </div>
        <div class="ol-suspense-label">شكون كان برا السالفة؟</div>
        <button type="button" class="pill-btn teal-outline-pill ol-suspense-skip" id="ol-suspense-skip">تخطي التشويق ⏭</button>
      </div>

      <!-- Phase 2: Dramatic Giant Reveal -->
      <div class="spotlight-content" id="ol-reveal-stage">
        <div class="spotlight-top-chip">${isCaught ? "🚨 تم الكشف!" : "😈 انتهت الجولة!"}</div>
        <div class="spotlight-stage">
          <span class="spotlight-ring r1"></span>
          <span class="spotlight-ring r2"></span>
          <span class="spotlight-ring r3"></span>
          <div class="spotlight-avatar-hero" id="ol-spotlight-hero" style="background:${outsider.color}">
            ${icons.playerAvatar(outsider.avatarId, outsider.color, 184)}
          </div>
          <img src="${stickerImg}" alt="" class="spotlight-meme-sticker" aria-hidden="true" />
        </div>
        <div class="spotlight-stamp">${isCaught ? "انكشف اللي برا السالفة!" : "هرب اللي برا السالفة!"}</div>
        <div class="spotlight-name">${esc(outsider.name)}</div>
        <div class="spotlight-sub">${isCaught ? "عندو فرصة أخيرة باش يختار الكلمة السرية!" : "الكل يشوف شكون كان برا السالفة"}</div>
        <button type="button" class="pill-btn gold-pill spotlight-skip-btn" id="ol-spotlight-skip">
          ${isCaught ? "اختيار الكلمة الآن ➔" : "شوف النتيجة ➔"}
        </button>
      </div>`;

    document.body.appendChild(overlay);
    spotlightOverlay = overlay;

    // Start 5-second suspense meme sound immediately!
    window.LammaAudio.stopMeme("suspense");
    window.LammaAudio.meme("suspense", "alarm", { volume: 0.9 });

    let phase = "suspense"; // "suspense" | "reveal" | "returning"
    const countEl = overlay.querySelector("#ol-suspense-count");
    for (let s = 4; s >= 1; s--) {
      (function (secLeft, delayMs) {
        scheduleSpotlight(function () {
          if (phase !== "suspense") return;
          if (countEl) {
            countEl.textContent = String(secLeft);
            countEl.classList.remove("count-bump");
            void countEl.offsetWidth;
            countEl.classList.add("count-bump");
          }
          if (secLeft <= 3) window.LammaAudio.tick();
        }, delayMs);
      })(s, (5 - s) * 1000);
    }

    function triggerReveal() {
      if (phase !== "suspense") return;
      phase = "reveal";
      overlay.classList.remove("is-suspense");
      overlay.classList.add("is-revealed");

      // Stop suspense riser and fire mood-matched reveal meme sound!
      window.LammaAudio.stopMeme("suspense");
      if (isCaught) {
        window.LammaAudio.meme("shocked", "check", { volume: 0.95 });
      } else {
        window.LammaAudio.meme("evil_laugh", "win", { volume: 0.95 });
      }

      // Auto-fly back to player's exact slot after holding the dramatic reveal
      scheduleSpotlight(triggerReturn, 2650);
    }

    function triggerReturn() {
      if (phase === "returning") return;
      if (phase === "suspense") {
        triggerReveal();
        return;
      }
      phase = "returning";
      const hero = overlay.querySelector("#ol-spotlight-hero");
      const currentTarget = root ? root.querySelector("[data-outsider-target]") : null;

      overlay.classList.add("is-returning");

      if (hero && currentTarget) {
        const heroRect = hero.getBoundingClientRect();
        const targetRect = currentTarget.getBoundingClientRect();
        const dx = (targetRect.left + targetRect.width / 2) - (heroRect.left + heroRect.width / 2);
        const dy = (targetRect.top + targetRect.height / 2) - (heroRect.top + heroRect.height / 2);
        const scale = Math.max(0.18, Math.min(1, targetRect.width / Math.max(heroRect.width, 1)));

        // Pin hero at its current visual position and fly it straight into its slot
        hero.style.transition = "none";
        hero.style.transform = "translate3d(0px, 0px, 0px) scale(1)";
        void hero.offsetWidth;
        hero.style.transition = "transform 720ms cubic-bezier(0.22, 1.08, 0.36, 1), box-shadow 720ms ease";
        hero.style.transform = "translate3d(" + dx.toFixed(1) + "px, " + dy.toFixed(1) + "px, 0px) scale(" + scale.toFixed(3) + ")";
      }

      scheduleSpotlight(function () {
        if (currentTarget) {
          currentTarget.style.visibility = "";
          currentTarget.classList.remove("avatar-land-pulse");
          void currentTarget.offsetWidth;
          currentTarget.classList.add("avatar-land-pulse");
        }
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        if (spotlightOverlay === overlay) spotlightOverlay = null;
        spotlightActive = false;
        window.LammaAudio.flip();
        if (onLand) onLand();
      }, 740);
    }

    const susSkipBtn = overlay.querySelector("#ol-suspense-skip");
    if (susSkipBtn) susSkipBtn.onclick = function (e) { e.stopPropagation(); triggerReveal(); };
    const skipBtn = overlay.querySelector("#ol-spotlight-skip");
    if (skipBtn) skipBtn.onclick = function (e) { e.stopPropagation(); triggerReturn(); };
    overlay.onclick = function () {
      if (phase === "reveal") triggerReturn();
    };

    // Launch reveal right after the full 5-second circular suspense!
    scheduleSpotlight(triggerReveal, 5000);
  }

  function startGame() {
    if (st.selectedIds.length < 3) {
      api.toast("اختار على الأقل 3 لاعبين باش تبدأ!");
      return;
    }
    const all = window.LammaStore.getPlayers();
    st.activePlayers = st.selectedIds.map(function (id) {
      return all.find(function (p) { return p.id === id; });
    }).filter(Boolean);

    const customWords = window.LammaStore.getCustomWords ? window.LammaStore.getCustomWords() : [];
    let cat = null;
    if (st.categoryId === "custom" && customWords.length > 0) {
      cat = { id: "custom", name: "كلماتكم الخاصة", icon: "✍️", words: customWords.slice() };
    } else if (st.categoryId === "random") {
      cat = window.OUTLOOP_CATEGORIES[Math.floor(Math.random() * window.OUTLOOP_CATEGORIES.length)];
    } else {
      cat = window.OUTLOOP_CATEGORIES.find(function (c) { return c.id === st.categoryId; }) || window.OUTLOOP_CATEGORIES[0];
    }

    st.category = cat;
    st.secretWord = cat.words[Math.floor(Math.random() * cat.words.length)];
    const outIdx = Math.floor(Math.random() * st.activePlayers.length);
    st.outsiderId = st.activePlayers[outIdx].id;

    // Assign optional special roles (Partner & Detective) among insiders when enough players
    const insiders = st.activePlayers.filter(function (p) { return p.id !== st.outsiderId; });
    const shuffledIns = window.LammaStore.shuffle(insiders);
    st.partnerId = (st.partnerEnabled && st.activePlayers.length >= 4 && shuffledIns.length >= 1) ? shuffledIns.shift().id : null;
    st.detectiveId = (st.detectiveEnabled && st.activePlayers.length >= 4 && shuffledIns.length >= 1) ? shuffledIns.shift().id : null;
    st.detectiveUsed = false;
    st.detectivePeekResult = null;

    st.startingIdx = starterOffset % st.activePlayers.length;
    starterOffset += 1;

    st.revealIdx = 0;
    st.revealed = false;
    st.blitzUsed = false;
    st.blitzActive = false;
    st.votes = {};
    st.voteIdx = 0;
    st.voteChoice = null;
    st.isRevote = false;
    st.tiedIds = [];
    st.guessedWord = null;
    st.phase = "pass";
    window.LammaAudio.meme("round_start", "click");
    render();
  }

  function beginDiscussion() {
    st.phase = "discuss";
    st.timeLeft = st.discussionSec;
    st.blitzActive = false;
    startTimer(function () {
      st.phase = "vote_pass";
      st.voteIdx = 0;
      st.voteChoice = null;
      window.LammaAudio.meme("suspense", "alarm", { volume: 0.72 });
      render();
    });
    render();
  }

  function tallyVotes() {
    const counts = {};
    const candidates = st.isRevote ? st.tiedIds : st.activePlayers.map(function (p) { return p.id; });
    candidates.forEach(function (id) { counts[id] = 0; });
    Object.values(st.votes).forEach(function (targetId) {
      if (counts[targetId] !== undefined) counts[targetId] += 1;
    });

    let maxV = 0;
    Object.values(counts).forEach(function (v) { if (v > maxV) maxV = v; });
    const topIds = Object.keys(counts).filter(function (id) { return counts[id] === maxV; });

    if (topIds.length > 1) {
      if (!st.isRevote) {
        st.isRevote = true;
        st.tiedIds = topIds;
        st.timeLeft = 30;
        st.phase = "tiebreak";
        window.LammaAudio.meme("shocked", "alarm");
        startTimer(function () {
          st.votes = {};
          st.voteIdx = 0;
          st.voteChoice = null;
          st.phase = "vote_pass";
          window.LammaAudio.meme("suspense", "alarm", { volume: 0.72 });
          render();
        });
        render();
      } else {
        // Still tied -> outsider evades!
        finishRound(false, "تعادل مرة ثانية! اللي برا السالفة هرب وما تكشفش.", true);
      }
      return;
    }

    const accusedId = topIds[0];
    if (accusedId === st.outsiderId) {
      // Caught! Ensure at least 3 decoy words even for short custom word lists
      let decoyPool = st.category.words.filter(function (w) { return w !== st.secretWord; });
      if (decoyPool.length < 3) {
        const extraCat = window.OUTLOOP_CATEGORIES[0];
        extraCat.words.forEach(function (w) {
          if (w !== st.secretWord && !decoyPool.includes(w)) decoyPool.push(w);
        });
      }
      const others = window.LammaStore.shuffle(decoyPool).slice(0, 3);
      st.guessChoices = window.LammaStore.shuffle([st.secretWord].concat(others));
      st.caughtOutsider = true;
      st.phase = "guess";
      render();
      showOutsiderSpotlight("caught", function () {
        if (!root) return;
        const card = root.querySelector(".ol-guess-card");
        if (card) card.classList.add("is-unlocked");
      });
    } else {
      const accused = window.LammaStore.getPlayer(accusedId);
      finishRound(false, "صوّتوا على " + accused.name + " بالغلط! اللي برا السالفة هرب!", true);
    }
  }

  function finishRound(insidersWon, reason, withSpotlight) {
    clearTimer();
    st.phase = "result";
    const outsider = window.LammaStore.getPlayer(st.outsiderId);
    let winnerIds = [];
    if (insidersWon) {
      winnerIds = st.activePlayers.filter(function (p) {
        return p.id !== st.outsiderId && p.id !== st.partnerId;
      }).map(function (p) { return p.id; });
      window.LammaStore.addWins(winnerIds, 1, "outloop");
    } else {
      winnerIds = [st.outsiderId];
      if (st.partnerId) winnerIds.push(st.partnerId);
      window.LammaStore.addWins(winnerIds, 2, "outloop");
    }
    if (api && api.onGameResult) {
      const ptsMap = {};
      winnerIds.forEach(function (id) { ptsMap[id] = insidersWon ? 2 : (id === st.outsiderId ? 3 : 2); });
      api.onGameResult("outloop", ptsMap, st.activePlayers.map(function (p) { return p.id; }));
    }
    st.resultSummary = {
      insidersWon: insidersWon,
      reason: reason,
      outsider: outsider,
      partner: st.partnerId ? window.LammaStore.getPlayer(st.partnerId) : null,
      detective: st.detectiveId ? window.LammaStore.getPlayer(st.detectiveId) : null,
      winnerIds: winnerIds,
    };
    render();
    if (withSpotlight) {
      showOutsiderSpotlight("escaped", function () {
        api.confetti();
      });
    } else {
      if (!insidersWon && window.LammaMontage && window.LammaMontage.trigger("tom", {
        caption: "العب غيرها!",
        badge: "خطف الجولة 😼",
      })) {
        api.confetti();
        return;
      }
      if (insidersWon && window.LammaMontage && window.LammaMontage.trigger("mj", {
        chance: 0.65,
        caption: "كشفتوا السالفة!",
        badge: "هي هي! مبروك ✨",
      })) {
        api.confetti();
        return;
      }
      window.LammaAudio.meme(insidersWon ? "hee_hee" : "evil_laugh", "win");
      api.confetti();
    }
  }

  function render() {
    if (!root || !st) return;
    const esc = window.LammaStore.escapeHtml;
    const allPlayers = window.LammaStore.getPlayers();
    const icons = window.LammaIcons;

    if (st.phase === "setup") {
      api.setHeader("برا السالفة", "3–8 لاعبين • تمرير الهاتف");
      const playerBtns = allPlayers.map(function (p) {
        const sel = st.selectedIds.includes(p.id);
        return `
          <button type="button" class="selectable-player ${sel ? "selected" : ""}" data-pid="${esc(p.id)}">
            ${icons.playerAvatar(p.avatarId, p.color, 34)}
            <span>${esc(p.name)}</span>
            <span class="check-dot">${sel ? "✓" : ""}</span>
          </button>`;
      }).join("");

      const customWords = window.LammaStore.getCustomWords ? window.LammaStore.getCustomWords() : [];
      const catList = [{ id: "random", name: "عشوائي", icon: "🎲" }]
        .concat(customWords.length > 0 ? [{ id: "custom", name: "كلماتكم (" + customWords.length + ")", icon: "✍️" }] : [])
        .concat(window.OUTLOOP_CATEGORIES);

      const catBtns = catList.map(function (c) {
        return `<button type="button" class="option-chip ${st.categoryId === c.id ? "selected" : ""}" data-cat="${esc(c.id)}">${c.icon} ${esc(c.name)}</button>`;
      }).join("");

      const customPanelHtml = `
        <div class="ol-custom-words-box">
          <span class="setup-group-label" style="margin:0;">✍️ زيد كلماتكم الخاصة (محفوظة على الجهاز)</span>
          <div class="ol-cw-row">
            <input type="text" id="ol-cw-input" class="player-name-input ol-cw-input" maxlength="24" placeholder="مثلاً: مقرونة جاريا، سيدي بوسعيد..." />
            <button type="button" id="ol-cw-add" class="pill-btn gold-pill ol-cw-add-btn">+ زيد</button>
          </div>
          ${customWords.length > 0 ? `
            <div class="ol-cw-tags">
              ${customWords.map(function (w) {
                return `<span class="ol-cw-tag">${esc(w)} <button type="button" class="ol-cw-del" data-cw-del="${esc(w)}" aria-label="حذف ${esc(w)}">×</button></span>`;
              }).join("")}
            </div>` : `<small class="muted-text">زيد كلمة وحدة أو أكثر باش يطلعلك اختيار «كلماتكم الخاصة» فوق.</small>`}
        </div>`;

      const steps = [
        {
          label: "اللاعبون",
          icon: "👥",
          title: "اختار اللاعبين للسهرة",
          subtitle: st.selectedIds.length + " مختارين (لازم 3 لاعبين أو أكثر)",
          html: `
            <div class="roster-select-grid">${playerBtns}</div>
            ${allPlayers.length < 3 ? `<p class="muted-text" style="margin-top:8px;color:var(--crimson);">زيد لاعب واحد على الأقل من «إدارة اللاعبين» في الرئيسية!</p>` : ""}`,
        },
        {
          label: "الموضوع",
          icon: "🎭",
          title: "اختار موضوع الكلمات السرية",
          subtitle: "مواضيع تونسية، عشوائي، أو كلماتكم الخاصة",
          html: `<div class="option-grid">${catBtns}</div>${customPanelHtml}`,
        },
        {
          label: "الوقت والأدوار",
          icon: "🕵️",
          title: "الوقت والأدوار الخاصة",
          subtitle: "تقدر ترجع وتعدّل أي خطوة قبل ما تنطلق الجولة",
          html: `
            <div>
              <span class="setup-group-label">وقت النقاش</span>
              <div class="option-grid">
                <button type="button" class="option-chip ${st.discussionSec === 60 ? "selected" : ""}" data-sec="60">60 ثانية</button>
                <button type="button" class="option-chip ${st.discussionSec === 90 ? "selected" : ""}" data-sec="90">90 ثانية</button>
                <button type="button" class="option-chip ${st.discussionSec === 120 ? "selected" : ""}" data-sec="120">دقيقتين</button>
              </div>
            </div>
            <div>
              <span class="setup-group-label">تحديات وأدوار خاصة (4 لاعبين أو أكثر)</span>
              <div class="option-grid">
                <button type="button" class="option-chip gold-sel ${st.blitzEnabled ? "selected" : ""}" data-blitz="1">⚡ سؤال سريع (${st.blitzEnabled ? "مفعّل" : "موقف"})</button>
                <button type="button" class="option-chip gold-sel ${st.partnerEnabled ? "selected" : ""}" id="ol-role-partner">🤝 الشريك (${st.partnerEnabled ? "مفعّل" : "موقف"})</button>
                <button type="button" class="option-chip gold-sel ${st.detectiveEnabled ? "selected" : ""}" id="ol-role-det">🔍 المحقّق (${st.detectiveEnabled ? "مفعّل" : "موقف"})</button>
              </div>
              <small class="muted-text" style="display:block;margin-top:6px;">🤝 الشريك يعرف اللي برا السالفة ويموّه عليه • 🔍 المحقّق عندو فحص سري واحد أثناء النقاش!</small>
            </div>`,
        },
      ];

      const wizOpts = {
        accent: "teal",
        steps: steps,
        step: st.setupStep,
        dir: st.setupDir,
        startId: "ol-start",
        startLabel: "ابدأ الجولة! 🎭",
        startClass: "pill-btn teal-pill btn-lively-glow",
        canProceed: function (curStep) {
          if (curStep === 0 && st.selectedIds.length < 3) {
            api.toast("اختار على الأقل 3 لاعبين باش تكمل!");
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
        onStart: startGame,
      };

      root.innerHTML = window.LammaWizard.render(wizOpts);
      window.LammaWizard.bind(root, wizOpts);

      root.querySelectorAll("[data-pid]").forEach(function (btn) {
        btn.onclick = function () {
          window.LammaAudio.click();
          const id = btn.dataset.pid;
          if (st.selectedIds.includes(id)) {
            st.selectedIds = st.selectedIds.filter(function (x) { return x !== id; });
          } else {
            st.selectedIds.push(id);
          }
          render();
        };
      });
      root.querySelectorAll("[data-cat]").forEach(function (btn) {
        btn.onclick = function () { window.LammaAudio.click(); st.categoryId = btn.dataset.cat; render(); };
      });
      const cwAdd = root.querySelector("#ol-cw-add");
      const cwInput = root.querySelector("#ol-cw-input");
      if (cwAdd && cwInput) {
        const doAdd = function () {
          const val = (cwInput.value || "").trim();
          if (!val) return;
          if (window.LammaStore.addCustomWord(val)) {
            window.LammaAudio.correct();
            st.categoryId = "custom";
            api.toast("تزادت كلمة «" + val + "» ✅");
            render();
          } else {
            api.toast("الكلمة موجودة أو القائمة ممتلئة!");
          }
        };
        cwAdd.onclick = doAdd;
        cwInput.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); doAdd(); } };
      }
      root.querySelectorAll("[data-cw-del]").forEach(function (b) {
        b.onclick = function () {
          window.LammaAudio.click();
          window.LammaStore.removeCustomWord(b.dataset.cwDel);
          if (st.categoryId === "custom" && window.LammaStore.getCustomWords().length === 0) {
            st.categoryId = "random";
          }
          render();
        };
      });
      root.querySelectorAll("[data-sec]").forEach(function (btn) {
        btn.onclick = function () { window.LammaAudio.click(); st.discussionSec = Number(btn.dataset.sec); render(); };
      });
      root.querySelectorAll("[data-blitz]").forEach(function (btn) {
        btn.onclick = function () { window.LammaAudio.click(); st.blitzEnabled = !st.blitzEnabled; render(); };
      });
      const partnerBtn = root.querySelector("#ol-role-partner");
      if (partnerBtn) partnerBtn.onclick = function () { window.LammaAudio.click(); st.partnerEnabled = !st.partnerEnabled; render(); };
      const detBtn = root.querySelector("#ol-role-det");
      if (detBtn) detBtn.onclick = function () { window.LammaAudio.click(); st.detectiveEnabled = !st.detectiveEnabled; render(); };
      return;
    }

    if (st.phase === "pass") {
      const p = st.activePlayers[st.revealIdx];
      const isOut = p.id === st.outsiderId;
      const isPartner = p.id === st.partnerId;
      const isDet = p.id === st.detectiveId;
      const outsiderObj = window.LammaStore.getPlayer(st.outsiderId);
      api.setHeader("برا السالفة", "كشف الأدوار (" + (st.revealIdx + 1) + "/" + st.activePlayers.length + ")");

      root.innerHTML = `
        <div class="stage-container ol-stage-enter" style="justify-content:center;">
          <div class="card-surface pass-card ol-pass-lively">
            <div class="ol-avatar-radar">
              <span class="radar-ring"></span>
              <span class="radar-ring r2"></span>
              <div class="pass-avatar-big avatar-float" style="background:${p.color}">${icons.playerAvatar(p.avatarId, p.color, 78)}</div>
            </div>
            <h3 class="ol-pop-heading" style="margin:0;font-size:1.42rem;font-weight:900;">${st.revealed ? "دور " + esc(p.name) : "اعطي التليفون لـ " + esc(p.name)}</h3>
            <p class="muted-text">ما تخلي حد غيرك يشوف الشاشة!</p>
            ${!st.revealed ? `
              <button type="button" id="ol-reveal" class="pill-btn gold-pill ol-pulse-btn" style="min-width:220px;">اضغط للكشف 👁️</button>
            ` : `
              <div class="secret-word-box secret-flip-pop ${isOut ? "outsider outsider-alert-shake" : ""}">
                <div class="mini-badge">${st.category.icon} ${esc(st.category.name)}</div>
                ${isOut ? `
                  <div class="secret-word-text">أنت برا السالفة!</div>
                  <p class="muted-text" style="color:var(--ink);">حاول تعرف الكلمة بلا ما يشكوا فيك 😉</p>
                ` : `
                  <p class="muted-text" style="margin-top:6px;">الكلمة السرية هي:</p>
                  <div class="secret-word-text">${esc(st.secretWord)}</div>
                  ${isPartner ? `<div class="ol-special-role-banner partner">🤝 دورك: <strong>الشريك!</strong><br/>اللي برا السالفة هو <strong>${esc(outsiderObj.name)}</strong> — موّه عليه وما تخليهمش يكشفوه!</div>` : ""}
                  ${isDet ? `<div class="ol-special-role-banner detective">🔍 دورك: <strong>المحقّق!</strong><br/>وقت النقاش عندك فحص سري واحد تكشف فيه دور لاعب.</div>` : ""}
                `}
              </div>
              <button type="button" id="ol-hide-next" class="pill-btn teal-pill btn-lively-glow" style="min-width:220px;">
                ${st.revealIdx + 1 < st.activePlayers.length ? "أخفِ الكلمة ومرّر ➔" : "الكل شاف! ابدأ النقاش 🚀"}
              </button>
            `}
          </div>
        </div>`;

      if (!st.revealed) {
        root.querySelector("#ol-reveal").onclick = function () {
          window.LammaAudio.reveal();
          st.revealed = true;
          render();
        };
      } else {
        root.querySelector("#ol-hide-next").onclick = function () {
          window.LammaAudio.click();
          if (st.revealIdx + 1 < st.activePlayers.length) {
            st.revealIdx += 1;
            st.revealed = false;
            render();
          } else {
            beginDiscussion();
          }
        };
      }
      return;
    }

    if (st.phase === "discuss" || st.phase === "tiebreak") {
      const starter = st.activePlayers[st.startingIdx];
      const isTie = st.phase === "tiebreak";
      api.setHeader("برا السالفة", isTie ? "جولة حسم التعادل" : "وقت النقاش والأسئلة");
      const sec = st.blitzActive ? st.blitzLeft : st.timeLeft;
      const tiedNames = st.tiedIds.map(function (id) { return window.LammaStore.getPlayer(id).name; }).join(" و ");

      const isUrgent = sec <= 10 || st.blitzActive;
      root.innerHTML = `
        <div class="stage-container ol-stage-enter" style="justify-content:center;">
          <div class="card-surface pass-card ol-discuss-card ${isTie ? "is-tie" : ""}">
            <span class="mini-badge badge-mode">${st.category.icon} ${esc(st.category.name)}</span>
            <div id="ol-timer-wrap" class="timer-sonar-wrap ${isUrgent ? "is-urgent" : ""} ${st.blitzActive ? "blitz-glow" : ""}">
              <span class="sonar-wave"></span>
              <span class="sonar-wave s2"></span>
              <div id="ol-timer-pill" class="timer-pill ${isUrgent ? "urgent" : ""}" style="font-size:1.5rem;padding:10px 24px;position:relative;z-index:2;">
                ${st.blitzActive ? "⚡ سؤال سريع: " : "⏱️ "}${window.LammaStore.formatTime(sec)}
              </div>
            </div>
            ${isTie ? `
              <h3 class="ol-pop-heading" style="margin:0;color:var(--crimson);font-size:1.35rem;">تعادل بين: ${esc(tiedNames)}!</h3>
              <p class="muted-text">عندكم 30 ثانية نقاش سريع وبعدها نعاودوا التصويت عليهم بركة.</p>
            ` : `
              <div class="ol-starter-badge">
                <div class="avatar-float">${icons.playerAvatar(starter.avatarId, starter.color, 38)}</div>
                <span>يبدأ السؤال: <strong style="color:var(--teal-dark);">${esc(starter.name)}</strong></span>
              </div>
              <p class="muted-text">اسألوا بعضكم أسئلة ذكية وغير مباشرة على «${esc(st.category.name)}» باش تعرفوا شكون يمثّل!</p>
            `}
            <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;width:100%;">
              ${!isTie && st.blitzEnabled && !st.blitzUsed ? `
                <button type="button" id="ol-blitz" class="pill-btn gold-pill ol-pulse-btn">⚡ جولة سؤال سريع (15ث)</button>
              ` : ""}
              ${!isTie && st.detectiveId && !st.detectiveUsed ? `
                <button type="button" id="ol-det-peek" class="pill-btn teal-outline-pill">🔍 فحص المحقّق السري</button>
              ` : ""}
              <button type="button" id="ol-go-vote" class="pill-btn terracotta-pill btn-lively-glow">مرّ للتصويت الآن 🗳️</button>
            </div>
          </div>
        </div>`;

      const bBtn = root.querySelector("#ol-blitz");
      if (bBtn) {
        bBtn.onclick = function () {
          window.LammaAudio.bonus();
          st.blitzUsed = true;
          st.blitzActive = true;
          st.blitzLeft = 15;
          render();
        };
      }
      const detPeekBtn = root.querySelector("#ol-det-peek");
      if (detPeekBtn) {
        detPeekBtn.onclick = function () {
          window.LammaAudio.flip();
          st.detectivePeekResult = null;
          st.phase = "detective_peek";
          render();
        };
      }
      root.querySelector("#ol-go-vote").onclick = function () {
        clearTimer();
        window.LammaAudio.meme("suspense", "alarm", { volume: 0.72 });
        st.votes = {};
        st.voteIdx = 0;
        st.voteChoice = null;
        st.phase = "vote_pass";
        render();
      };
      return;
    }

    if (st.phase === "detective_peek") {
      const det = window.LammaStore.getPlayer(st.detectiveId);
      const targets = st.activePlayers.filter(function (p) { return p.id !== st.detectiveId; });
      api.setHeader("برا السالفة", "فحص المحقّق السري");
      root.innerHTML = `
        <div class="stage-container ol-stage-enter">
          <div class="card-surface setup-panel" style="text-align:center;align-items:center;">
            <span class="mini-badge">🔍 سرّي للمحقّق ${esc(det.name)} فقط!</span>
            ${!st.detectivePeekResult ? `
              <h3 style="margin:0;font-size:1.25rem;">اختار لاعب واحد تكشف دوره سرياً</h3>
              <div class="vote-grid">
                ${targets.map(function (c, idx) {
                  return `
                    <button type="button" class="vote-btn ol-stagger-pop" style="--i:${idx};" data-det-target="${esc(c.id)}">
                      ${icons.playerAvatar(c.avatarId, c.color, 44)}
                      <span>${esc(c.name)}</span>
                    </button>`;
                }).join("")}
              </div>
              <button type="button" id="ol-det-cancel" class="pill-btn teal-outline-pill full-w">رجوع للنقاش</button>
            ` : `
              <div class="secret-word-box secret-flip-pop ${st.detectivePeekResult.isOut ? "outsider" : ""}">
                <div style="font-size:1.1rem;font-weight:900;">${esc(st.detectivePeekResult.name)}</div>
                <div class="secret-word-text" style="font-size:1.5rem;">
                  ${st.detectivePeekResult.isOut ? "🚨 برا السالفة!" : "✅ داخل السالفة"}
                </div>
              </div>
              <button type="button" id="ol-det-done" class="pill-btn teal-pill full-w">فهمت، رجوع للنقاش ➔</button>
            `}
          </div>
        </div>`;

      root.querySelectorAll("[data-det-target]").forEach(function (b) {
        b.onclick = function () {
          const tId = b.dataset.detTarget;
          const tObj = window.LammaStore.getPlayer(tId);
          st.detectiveUsed = true;
          st.detectivePeekResult = { name: tObj.name, isOut: tId === st.outsiderId };
          window.LammaAudio.reveal();
          render();
        };
      });
      const cancelB = root.querySelector("#ol-det-cancel");
      if (cancelB) cancelB.onclick = function () { window.LammaAudio.click(); st.phase = "discuss"; render(); };
      const doneB = root.querySelector("#ol-det-done");
      if (doneB) doneB.onclick = function () { window.LammaAudio.click(); st.phase = "discuss"; render(); };
      return;
    }

    if (st.phase === "vote_pass") {
      const voter = st.activePlayers[st.voteIdx];
      const candidates = (st.isRevote
        ? st.tiedIds.map(function (id) { return st.activePlayers.find(function (p) { return p.id === id; }); })
        : st.activePlayers
      ).filter(function (p) { return p && p.id !== voter.id; });

      api.setHeader("برا السالفة", "التصويت السري (" + (st.voteIdx + 1) + "/" + st.activePlayers.length + ")");
      root.innerHTML = `
        <div class="stage-container ol-stage-enter">
          <div class="card-surface setup-panel" style="text-align:center;align-items:center;">
            <div class="avatar-float">${icons.playerAvatar(voter.avatarId, voter.color, 58)}</div>
            <h3 style="margin:0;font-size:1.3rem;">دور ${esc(voter.name)} باش يصوّت</h3>
            <p class="muted-text">شكون تشك فيه برا السالفة؟</p>
            <div class="vote-grid">
              ${candidates.map(function (c, idx) {
                return `
                  <button type="button" class="vote-btn ol-stagger-pop ${st.voteChoice === c.id ? "selected ol-vote-picked" : ""}" style="--i:${idx};" data-vote="${esc(c.id)}">
                    ${icons.playerAvatar(c.avatarId, c.color, 44)}
                    <span>${esc(c.name)}</span>
                  </button>`;
              }).join("")}
            </div>
            <button type="button" id="ol-confirm-vote" class="pill-btn teal-pill full-w ${st.voteChoice ? "btn-lively-glow" : ""}" ${st.voteChoice ? "" : "disabled"}>
              تأكيد التصويت ${st.voteIdx + 1 < st.activePlayers.length ? "وتمرير" : "وكشف النتيجة"}
            </button>
          </div>
        </div>`;

      root.querySelectorAll("[data-vote]").forEach(function (btn) {
        btn.onclick = function () {
          window.LammaAudio.click();
          st.voteChoice = btn.dataset.vote;
          render();
        };
      });
      root.querySelector("#ol-confirm-vote").onclick = function () {
        if (!st.voteChoice) return;
        window.LammaAudio.click();
        st.votes[voter.id] = st.voteChoice;
        st.voteChoice = null;
        if (st.voteIdx + 1 < st.activePlayers.length) {
          st.voteIdx += 1;
          render();
        } else {
          tallyVotes();
        }
      };
      return;
    }

    if (st.phase === "guess") {
      const outsider = window.LammaStore.getPlayer(st.outsiderId);
      api.setHeader("برا السالفة", "فرصة التخمين الأخيرة!");
      root.innerHTML = `
        <div class="stage-container ol-stage-enter">
          <div class="card-surface setup-panel ol-guess-card" style="text-align:center;align-items:center;">
            <div class="ol-guess-avatar-wrap">
              <div class="ol-guess-avatar-slot" data-outsider-target="true" style="background:${outsider.color}">
                ${icons.playerAvatar(outsider.avatarId, outsider.color, 76)}
              </div>
              <span class="ol-caught-pill">🕵️ انكشف!</span>
            </div>
            <span class="mini-badge badge-mode">طيّحوك يا ${esc(outsider.name)}!</span>
            <h3 style="margin:0;font-size:1.35rem;">فرصتك الأخيرة باش تخمّن الكلمة وتخطف +2 نقاط!</h3>
            <p class="muted-text">الموضوع: ${st.category.icon} ${esc(st.category.name)}</p>
            <div class="guess-grid">
              ${st.guessChoices.map(function (w, idx) {
                return `<button type="button" class="guess-choice-btn ol-stagger-pop" style="--i:${idx};" data-guess="${esc(w)}">${esc(w)}</button>`;
              }).join("")}
            </div>
          </div>
        </div>`;

      root.querySelectorAll("[data-guess]").forEach(function (btn) {
        btn.onclick = function () {
          if (spotlightActive || st.guessedWord !== null) return;
          const pick = btn.dataset.guess;
          st.guessedWord = pick;
          root.querySelectorAll("[data-guess]").forEach(function (b) { b.disabled = true; });
          if (pick === st.secretWord) {
            btn.classList.add("correct", "guess-pop-win");
            window.LammaAudio.meme("nice", "correct");
            guessTimerId = setTimeout(function () {
              guessTimerId = null;
              finishRound(false, outsider.name + " خمّن الكلمة صحيحة وخطف الجولة!", false);
            }, 680);
          } else {
            btn.classList.add("wrong", "guess-pop-wrong");
            root.querySelectorAll("[data-guess]").forEach(function (b) {
              if (b.dataset.guess === st.secretWord) b.classList.add("correct", "guess-pop-win");
            });
            window.LammaAudio.wrong();
            guessTimerId = setTimeout(function () {
              guessTimerId = null;
              finishRound(true, outsider.name + " اختار «" + pick + "» بالغلط! الكلمة كانت «" + st.secretWord + "».", false);
            }, 920);
          }
        };
      });
      return;
    }

    if (st.phase === "result") {
      const r = st.resultSummary;
      api.setHeader("برا السالفة", "نتيجة الجولة");
      root.innerHTML = `
        <div class="stage-container ol-stage-enter">
          <div class="card-surface results-card">
            <div class="winner-trophy ol-trophy-bounce">${r.insidersWon ? "🎉" : "🕵️"}</div>
            <h3 class="winner-title">${r.insidersWon ? "ربحوا اللي داخل السالفة!" : "ربح اللي برا السالفة!"}</h3>
            <p class="muted-text" style="font-size:1rem;color:var(--ink);">${esc(r.reason)}</p>
            <div class="secret-word-box secret-flip-pop ${r.insidersWon ? "" : "outsider"}">
              <div class="ol-result-outsider-hero">
                <div class="ol-result-avatar-slot" data-outsider-target="true" style="background:${r.outsider.color}">
                  ${icons.playerAvatar(r.outsider.avatarId, r.outsider.color, 58)}
                </div>
                <div style="text-align:start;">
                  <div style="font-size:0.82rem;opacity:0.85;">اللي كان برا السالفة:</div>
                  <div style="font-size:1.1rem;font-weight:900;">${esc(r.outsider.name)}</div>
                </div>
              </div>
              <div class="secret-word-text">${esc(st.secretWord)}</div>
              <div class="mini-badge">${st.category.icon} ${esc(st.category.name)}</div>
            </div>
            <div class="results-table">
              ${st.activePlayers.map(function (p, idx) {
                const isW = r.winnerIds.includes(p.id);
                const isOutRow = p.id === st.outsiderId;
                const isPartRow = p.id === st.partnerId;
                const isDetRow = p.id === st.detectiveId;
                const pts = isW ? (isOutRow ? "+2" : "+1") : "0";
                return `
                  <div class="results-row ol-stagger-pop ${isW ? "is-winner" : ""} ${isOutRow ? "is-outsider-row" : ""}" style="--i:${idx};">
                    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                      ${icons.playerAvatar(p.avatarId, p.color, 34)}
                      <span>${esc(p.name)}
                        ${isOutRow ? `<span class="ol-mini-out-tag">برا السالفة</span>` : ""}
                        ${isPartRow ? `<span class="mini-badge" style="padding:1px 6px;">🤝 شريك</span>` : ""}
                        ${isDetRow ? `<span class="mini-badge" style="padding:1px 6px;">🔍 محقّق</span>` : ""}
                      </span>
                    </div>
                    <span style="color:${isW ? "var(--gold-dark)" : "var(--ink-muted)"};">${pts} نقطة</span>
                  </div>`;
              }).join("")}
            </div>
            <div style="display:flex;gap:10px;width:100%;flex-wrap:wrap;margin-top:6px;">
              ${api.isTournament && api.isTournament() ? `
                <button type="button" id="ol-tourn-next" class="pill-btn gold-pill btn-lively-glow full-w">اللعبة التالية في السهرة ➔</button>
              ` : `
                <button type="button" id="ol-rematch" class="pill-btn gold-pill btn-lively-glow" style="flex:1;">نفس اللاعبين ⚡</button>
                <button type="button" id="ol-again" class="pill-btn teal-pill" style="flex:1;">تعديل الإعدادات 🔁</button>
                <button type="button" id="ol-home" class="pill-btn teal-outline-pill" style="flex:1;">الرئيسية</button>
              `}
            </div>
          </div>
        </div>`;
      const tNext = root.querySelector("#ol-tourn-next");
      if (tNext) tNext.onclick = function () { api.nextTournamentGame(); };
      const rmBtn = root.querySelector("#ol-rematch");
      if (rmBtn) rmBtn.onclick = function () { window.LammaAudio.click(); startGame(); };
      const agBtn = root.querySelector("#ol-again");
      if (agBtn) agBtn.onclick = function () { window.LammaAudio.click(); resetSetup(); };
      const hBtn = root.querySelector("#ol-home");
      if (hBtn) hBtn.onclick = function () { api.goHome(); };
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
      if (spotlightActive) {
        clearSpotlight();
        return true;
      }
      if (st && st.phase === "detective_peek") {
        st.phase = "discuss";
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
    destroy: function () {
      clearTimer();
      clearSpotlight();
      root = null;
      api = null;
    },
  };
})();
