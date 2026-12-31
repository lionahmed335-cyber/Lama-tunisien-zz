/* Game 2: تحدي ترتيب الطعام والبرغر (Food & Burger Assembly) — 1P Solo / 2P Split-Screen Race + Juicy Animations */
window.LammaGames = window.LammaGames || {};

window.LammaGames.food = (function () {
  const TARGET_ORDERS = 5;
  const PREVIEW_MS = 10000;
  let root = null;
  let api = null;
  let tickId = null;
  let timers = [];
  let paused = false;
  let st = null;

  function schedule(fn, ms) {
    const id = setTimeout(function () {
      timers = timers.filter(function (t) { return t !== id; });
      if (root && st) fn();
    }, ms);
    timers.push(id);
    return id;
  }

  function clearAllTimers() {
    if (tickId) { clearInterval(tickId); tickId = null; }
    timers.forEach(function (id) { clearTimeout(id); });
    timers = [];
  }

  function buildDeck(diff) {
    const pool = window.FOOD_RECIPES.filter(function (r) {
      if (diff === "easy") return r.tier === "easy";
      if (diff === "medium") return r.tier === "medium" || r.tier === "easy";
      return r.tier === "hard" || r.tier === "medium";
    });
    return window.LammaStore.shuffle(pool).slice(0, TARGET_ORDERS);
  }

  function padButtonsForRecipe(recipe, diff) {
    const allKeys = Object.keys(window.LammaIcons.foodLayers);
    const uniqueNeeded = [];
    recipe.layers.forEach(function (k) { if (!uniqueNeeded.includes(k)) uniqueNeeded.push(k); });
    const targetCount = diff === "easy" ? Math.max(uniqueNeeded.length, 6) : Math.max(uniqueNeeded.length + 3, 9);
    const extras = window.LammaStore.shuffle(allKeys.filter(function (k) { return !uniqueNeeded.includes(k); }));
    const combined = uniqueNeeded.concat(extras.slice(0, Math.max(0, targetCount - uniqueNeeded.length)));
    return diff === "easy" ? combined : window.LammaStore.shuffle(combined);
  }

  function previewDurationForOrder(orderIdx, shrinkEnabled) {
    if (!shrinkEnabled) return PREVIEW_MS;
    const table = [10000, 8000, 6500, 5000, 4000];
    return table[Math.min(table.length - 1, Math.max(0, orderIdx))];
  }

  function createLane(player, deck, diff, shrinkEnabled) {
    const r = deck[0];
    const pMs = previewDurationForOrder(0, shrinkEnabled);
    return {
      player: player,
      deck: deck,
      orderIdx: 0,
      built: [],
      errors: 0,
      combo: 0,
      penaltySec: 0,
      bonusSec: 0,
      elapsedMs: 0,
      finished: false,
      serving: false,
      shuffledOnce: false,
      inPreview: true,
      previewTotalMs: pMs,
      previewMsLeft: pMs,
      hidden: false,
      surprise: false,
      rushActive: false,
      rushMsLeft: 0,
      rushTotalMs: 16000,
      buttons: padButtonsForRecipe(r, diff),
    };
  }

  function spawnFlyingIngredient(laneIdx, sourceBtn, key) {
    const laneEl = root && root.querySelector("#food-lane-" + laneIdx);
    const plateZone = laneEl && laneEl.querySelector(".burger-plate-zone");
    const layerMeta = window.LammaIcons.foodLayers[key];
    if (!sourceBtn || !plateZone || !layerMeta) return;

    const srcRect = sourceBtn.getBoundingClientRect();
    const dstRect = plateZone.getBoundingClientRect();
    const flyer = document.createElement("div");
    flyer.className = "food-flying-ing";
    flyer.innerHTML = layerMeta.svg;

    const startX = srcRect.left + srcRect.width / 2 - 42;
    const startY = srcRect.top + srcRect.height / 2 - 18;
    const endX = dstRect.left + dstRect.width / 2 - 42;
    const endY = dstRect.top + dstRect.height * 0.45 - 18;

    flyer.style.left = startX + "px";
    flyer.style.top = startY + "px";
    document.body.appendChild(flyer);

    const midX = (startX + endX) / 2;
    const midY = Math.min(startY, endY) - 48;

    const dxMid = midX - startX;
    const dyMid = midY - startY;
    const dxEnd = endX - startX;
    const dyEnd = endY - startY;

    if (flyer.animate) {
      const anim = flyer.animate([
        { transform: "translate3d(0, 0, 0) scale(0.85) rotate(-8deg)", opacity: 1 },
        { transform: "translate3d(" + dxMid.toFixed(1) + "px, " + dyMid.toFixed(1) + "px, 0) scale(1.25) rotate(6deg)", opacity: 1, offset: 0.48 },
        { transform: "translate3d(" + dxEnd.toFixed(1) + "px, " + dyEnd.toFixed(1) + "px, 0) scale(1.05) rotate(0deg)", opacity: 0.25 },
      ], { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" });
      anim.onfinish = function () { flyer.remove(); };
    }
    schedule(function () { if (flyer.parentNode) flyer.remove(); }, 360);
  }

  function spawnSparkles(laneEl, count, emojis) {
    if (!laneEl) return;
    const plateZone = laneEl.querySelector(".burger-plate-zone");
    if (!plateZone) return;
    const glyphs = emojis || ["✨", "⭐", "💫"];
    for (let i = 0; i < count; i++) {
      const sp = document.createElement("span");
      sp.className = "food-sparkle-puff";
      sp.textContent = glyphs[i % glyphs.length];
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const dist = 36 + Math.random() * 44;
      sp.style.setProperty("--sx", Math.cos(angle) * dist + "px");
      sp.style.setProperty("--sy", (Math.sin(angle) * dist - 14) + "px");
      plateZone.appendChild(sp);
      schedule(function () { sp.remove(); }, 620);
    }
  }

  function endPreview(laneIdx) {
    const lane = st && st.lanes[laneIdx];
    if (!lane || !lane.inPreview) return;
    lane.inPreview = false;
    lane.previewMsLeft = 0;
    lane.built = [];
    lane.hidden = true;
    window.LammaAudio.stopMeme("suspense");
    window.LammaAudio.reveal();
    updateLaneUi(laneIdx);
    const laneEl = root && root.querySelector("#food-lane-" + laneIdx);
    if (laneEl) {
      laneEl.classList.remove("food-ready-pop");
      void laneEl.offsetWidth;
      laneEl.classList.add("food-ready-pop");
      schedule(function () { laneEl.classList.remove("food-ready-pop"); }, 420);
    }
  }

  function resetSetup() {
    clearAllTimers();
    const players = window.LammaStore.getPlayers();
    const p1 = players[0];
    const p2 = players[1] || players[0];
    st = {
      phase: "setup",
      setupStep: 0,
      setupDir: "next",
      mode: players.length >= 2 ? "2p" : "1p",
      diff: "medium",
      rushOrderEnabled: true,
      shrinkPreviewEnabled: false,
      p1Id: p1.id,
      p2Id: p2.id,
      lanes: [],
      winnerIdx: null,
    };
    render();
  }

  function startMatch() {
    const p1 = window.LammaStore.getPlayer(st.p1Id);
    const p2 = window.LammaStore.getPlayer(st.p2Id);
    const deck1 = buildDeck(st.diff);
    // Use same deck order for fair 2P head-to-head race!
    const deck2 = deck1.map(function (r) { return Object.assign({}, r, { layers: r.layers.slice() }); });
    st.lanes = [createLane(p1, deck1, st.diff, st.shrinkPreviewEnabled)];
    if (st.mode === "2p") {
      st.lanes.push(createLane(p2, deck2, st.diff, st.shrinkPreviewEnabled));
      st.lanes[0].surprise = false;
      st.lanes[1].surprise = false;
    }
    st.phase = "play";
    st.winnerIdx = null;
    window.LammaAudio.meme("round_start", "reveal");
    render();

    clearAllTimers();
    tickId = setInterval(function () {
      if (paused || !st || st.phase !== "play") return;
      st.lanes.forEach(function (lane, idx) {
        if (lane.finished || lane.serving) return;
        if (lane.inPreview && lane.previewMsLeft > 0) {
          const prevSec = Math.ceil(lane.previewMsLeft / 100);
          const prevWhole = Math.ceil(lane.previewMsLeft / 1000);
          lane.previewMsLeft = Math.max(0, lane.previewMsLeft - 100);
          const nextWhole = Math.ceil(lane.previewMsLeft / 1000);
          const barEl = root && root.querySelector("#food-preview-bar-" + idx);
          if (barEl) {
            const pct = Math.max(0, (lane.previewMsLeft / (lane.previewTotalMs || PREVIEW_MS)) * 100);
            barEl.style.width = pct + "%";
            barEl.classList.toggle("warn", nextWhole <= 5 && nextWhole > 3);
            barEl.classList.toggle("danger", nextWhole <= 3);
          }
          if (nextWhole !== prevWhole || prevSec === Math.ceil((lane.previewTotalMs || PREVIEW_MS) / 100)) {
            if (nextWhole === 6 && idx === 0 && (lane.previewTotalMs || PREVIEW_MS) >= 8000) {
              window.LammaAudio.meme("suspense", null, { volume: 0.42 });
            }
            if (nextWhole > 0 && nextWhole <= 3) window.LammaAudio.tick();
            const pEl = root && root.querySelector("#food-preview-sec-" + idx);
            if (pEl) {
              pEl.textContent = "👀 احفظ الترتيب: " + nextWhole + "ث";
              pEl.classList.toggle("urgent-pulse", nextWhole <= 3 && nextWhole > 0);
            }
          }
          if (lane.previewMsLeft === 0) {
            endPreview(idx);
          }
          return;
        }
        lane.elapsedMs += 100;
        if (lane.rushActive && lane.rushMsLeft > 0) {
          lane.rushMsLeft = Math.max(0, lane.rushMsLeft - 100);
          const rushBar = root && root.querySelector("#food-rush-bar-" + idx);
          if (rushBar) {
            rushBar.style.width = Math.max(0, (lane.rushMsLeft / lane.rushTotalMs) * 100) + "%";
          }
          const rushTxt = root && root.querySelector("#food-rush-sec-" + idx);
          if (rushTxt) {
            rushTxt.textContent = "⚡ زبون مستعجل: " + Math.ceil(lane.rushMsLeft / 1000) + "ث";
          }
          if (lane.rushMsLeft === 0) {
            lane.rushActive = false;
            lane.penaltySec += 3;
            api.toast("فات وقت الزبون المستعجل! +3ث عقوبة");
            window.LammaAudio.alarm();
            const rWrap = root && root.querySelector("#food-rush-wrap-" + idx);
            if (rWrap) rWrap.remove();
          }
        }
        const tEl = root && root.querySelector("#food-time-" + idx);
        if (tEl) {
          const totalSec = Math.max(0, (lane.elapsedMs / 1000) + lane.penaltySec - (lane.bonusSec || 0));
          tEl.textContent = "⏱️ " + totalSec.toFixed(1) + "ث";
        }
      });
    }, 100);
  }

  function tapIngredient(laneIdx, key, btnEl) {
    if (!st || st.phase !== "play" || paused) return;
    const lane = st.lanes[laneIdx];
    if (!lane || lane.finished || lane.serving || lane.inPreview) return;
    const recipe = lane.deck[lane.orderIdx];
    const expected = recipe.layers[lane.built.length];

    if (key === expected) {
      spawnFlyingIngredient(laneIdx, btnEl, key);
      lane.built.push(key);
      lane.combo += 1;
      lane.shuffledOnce = false;

      if (lane.built.length >= recipe.layers.length) {
        // Order complete — iconic burger meme for burgers/surprise orders, nice for others!
        lane.serving = true;
        let stampMsg = lane.orderIdx + 1 >= TARGET_ORDERS ? "ختمتها! 🏆" : "صحة! طلب جاهز ✅";
        if (lane.rushActive && lane.rushMsLeft > 0) {
          lane.bonusSec = (lane.bonusSec || 0) + 3;
          lane.rushActive = false;
          stampMsg = "زبون مستعجل راضي! -3ث ⚡";
        }
        const isBurgerOrder = lane.surprise || /برغ|برج/.test(recipe.name || "");
        window.LammaAudio.meme(isBurgerOrder ? "burger_eggplant" : "nice", "correct");
        updateLaneUi(laneIdx);
        const laneEl = root && root.querySelector("#food-lane-" + laneIdx);
        if (laneEl) {
          const plate = laneEl.querySelector(".burger-plate-zone");
          if (plate) plate.classList.add("is-serving");
          spawnSparkles(laneEl, 9, ["✨", "🎉", "⭐", "🔥"]);
          const stamp = document.createElement("div");
          stamp.className = "food-served-stamp";
          stamp.textContent = stampMsg;
          laneEl.appendChild(stamp);
          schedule(function () { stamp.remove(); }, 680);
        }

        schedule(function () {
          if (!st || st.phase !== "play") return;
          lane.serving = false;
          lane.orderIdx += 1;
          if (lane.orderIdx >= TARGET_ORDERS) {
            lane.finished = true;
            lane.built = [];
            finishIfReady(laneIdx);
            return;
          }
          const nextRec = lane.deck[lane.orderIdx];
          lane.built = [];
          lane.surprise = lane.orderIdx === 3;
          lane.rushActive = Boolean(st.rushOrderEnabled && (lane.orderIdx === 2 || lane.orderIdx === 4));
          lane.rushTotalMs = Math.max(12000, nextRec.layers.length * 2600);
          lane.rushMsLeft = lane.rushTotalMs;
          if (lane.surprise || lane.rushActive) window.LammaAudio.bonus();
          lane.buttons = padButtonsForRecipe(nextRec, st.diff);
          lane.hidden = false;
          lane.inPreview = true;
          const pMs = previewDurationForOrder(lane.orderIdx, st.shrinkPreviewEnabled);
          lane.previewTotalMs = pMs;
          lane.previewMsLeft = pMs;
          updateLaneUi(laneIdx);
        }, 620);
        return;
      }

      if (st.diff === "hard") {
        lane.buttons = window.LammaStore.shuffle(lane.buttons);
        lane.shuffledOnce = true;
      }
      if (lane.combo >= 4) {
        window.LammaAudio.combo(lane.combo, "place");
      } else if (window.LammaAudio.ingredientPop) {
        window.LammaAudio.ingredientPop(key, lane.combo);
      } else {
        window.LammaAudio.combo(lane.combo, "place");
      }
      updateLaneUi(laneIdx);
      const laneEl = root && root.querySelector("#food-lane-" + laneIdx);
      if (laneEl && lane.combo >= 3) {
        spawnSparkles(laneEl, 4, ["🔥", "✨"]);
      } else if (laneEl) {
        spawnSparkles(laneEl, 3, ["✨", "⭐"]);
      }
    } else {
      lane.errors += 1;
      lane.combo = 0;
      lane.penaltySec += 2;
      window.LammaAudio.wrong();

      if (btnEl) {
        btnEl.classList.remove("ing-btn-wrong");
        void btnEl.offsetWidth;
        btnEl.classList.add("ing-btn-wrong");
        schedule(function () { btnEl.classList.remove("ing-btn-wrong"); }, 460);
      }

      const laneEl = root && root.querySelector("#food-lane-" + laneIdx);
      if (laneEl) {
        laneEl.classList.remove("shake-error");
        void laneEl.offsetWidth;
        laneEl.classList.add("shake-error");
        laneEl.querySelectorAll(".penalty-float").forEach(function (el) { el.remove(); });
        const pop = document.createElement("div");
        pop.className = "penalty-float";
        pop.textContent = "غلط! +2ث عقوبة";
        laneEl.appendChild(pop);
        spawnSparkles(laneEl, 5, ["💥", "💢", "😅"]);
        const stampId = Date.now();
        laneEl.dataset.errStamp = String(stampId);
        schedule(function () {
          pop.remove();
          if (laneEl.dataset.errStamp === String(stampId)) {
            laneEl.classList.remove("shake-error");
          }
        }, 720);
      }
      const errEl = root && root.querySelector("#food-err-" + laneIdx);
      if (errEl) errEl.textContent = "أخطاء: " + lane.errors;
      const comboEl = root && root.querySelector("#food-combo-" + laneIdx);
      if (comboEl) comboEl.remove();
    }
  }

  function finishIfReady(firstFinishedIdx) {
    if (st.mode === "1p") {
      clearAllTimers();
      st.winnerIdx = 0;
      const lane = st.lanes[0];
      const totalSec = Math.max(0, lane.elapsedMs / 1000 + lane.penaltySec - (lane.bonusSec || 0));
      const best = window.LammaStore.getStats().bestFoodTimeMs;
      if (!best || totalSec * 1000 < best) {
        window.LammaStore.updateStats({ bestFoodTimeMs: Math.round(totalSec * 1000) });
      }
      window.LammaStore.addWins([lane.player.id], 1, "food");
      if (api && api.onGameResult) {
        const ptsMap = {};
        ptsMap[lane.player.id] = 3;
        api.onGameResult("food", ptsMap, [lane.player.id]);
      }
      st.phase = "result";
      if (lane.errors >= 4 && window.LammaMontage && window.LammaMontage.trigger("tired", {
        caption: "الكوزينة نجات بصعوبة!",
        badge: "تعبنا في التحضير 😅",
      })) {
        api.confetti();
        render();
        return;
      }
      const shownWin = window.LammaMontage && window.LammaMontage.trigger("mj", {
        chance: 0.65,
        caption: "شيف أسطوري!",
        badge: "هي هي! مبروك ✨",
      });
      if (!shownWin) window.LammaAudio.meme("hee_hee", "win");
      api.confetti();
      render();
      return;
    }
    // 2P: first to finish all 5 orders wins immediately!
    clearAllTimers();
    st.winnerIdx = firstFinishedIdx;
    window.LammaStore.addWins([st.lanes[firstFinishedIdx].player.id], 1, "food");
    if (api && api.onGameResult) {
      const ptsMap = {};
      const loserIdx = firstFinishedIdx === 0 ? 1 : 0;
      ptsMap[st.lanes[firstFinishedIdx].player.id] = 3;
      ptsMap[st.lanes[loserIdx].player.id] = 1;
      api.onGameResult("food", ptsMap, st.lanes.map(function (l) { return l.player.id; }));
    }
    st.phase = "result";
    const winLane = st.lanes[firstFinishedIdx];
    if (winLane.errors >= 4 && window.LammaMontage && window.LammaMontage.trigger("peace", {
      caption: "فاز بأعجوبة!",
      badge: "صوت الرحمة 🌅",
    })) {
      api.confetti();
      render();
      return;
    }
    const shownWin2 = window.LammaMontage && window.LammaMontage.trigger("mj", {
      chance: 0.65,
      caption: "أسرع شيف في تونس!",
      badge: "هي هي! فوز ناري ✨",
    });
    if (!shownWin2) window.LammaAudio.meme("hee_hee", "win");
    api.confetti();
    render();
  }

  function laneInnerHtml(lane, idx) {
    const esc = window.LammaStore.escapeHtml;
    const layersMeta = window.LammaIcons.foodLayers;
    const recipe = lane.deck[lane.orderIdx];
    const totalSec = Math.max(0, (lane.elapsedMs / 1000) + lane.penaltySec - (lane.bonusSec || 0));
    const isPreview = Boolean(lane.inPreview);
    const showHiddenOverlay = !isPreview;
    const previewPct = Math.max(0, (lane.previewMsLeft / (lane.previewTotalMs || PREVIEW_MS)) * 100);
    const previewSec = Math.ceil(lane.previewMsLeft / 1000);
    const rushPct = Math.max(0, (lane.rushMsLeft / (lane.rushTotalMs || 16000)) * 100);
    const rushSec = Math.ceil(lane.rushMsLeft / 1000);

    const recipeHtml = showHiddenOverlay
      ? recipe.layers.map(function (_, i) {
          const isDone = i < lane.built.length;
          return `<div class="recipe-step-slot ${isDone ? "is-filled" : ""}">${isDone ? "✓" : (i + 1)}</div>`;
        }).join("")
      : recipe.layers.map(function (k) {
          return `
            <div class="recipe-step-pill next">
              <span class="recipe-step-mini-svg">${layersMeta[k].svg}</span>
              <span>${esc(layersMeta[k].label)}</span>
            </div>`;
        }).join("");

    const displayLayers = isPreview ? recipe.layers : lane.built;
    const plateHtml = displayLayers.map(function (k, i) {
      const isLast = !isPreview && i === displayLayers.length - 1;
      const previewDelay = isPreview ? 'style="animation-delay:' + (i * 0.08) + 's"' : "";
      return `<div class="stacked-layer ${isLast ? "layer-drop-squash" : ""} ${isPreview ? "layer-preview-float" : ""}" ${previewDelay}>${layersMeta[k].svg}</div>`;
    }).join("");

    const buttonsHtml = lane.buttons.map(function (k, bi) {
      const popCls = lane.shuffledOnce ? "ing-btn-shuffle-pop" : "";
      const delayStyle = lane.shuffledOnce ? 'style="animation-delay:' + (bi * 22) + 'ms"' : "";
      return `
        <button type="button" class="ing-btn ${popCls}" ${delayStyle} data-lane="${idx}" data-key="${esc(k)}" ${isPreview || lane.serving ? "disabled" : ""}>
          ${layersMeta[k].svg}
          <span>${esc(layersMeta[k].label)}</span>
        </button>`;
    }).join("");

    return `
      <div class="food-lane-header">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          ${window.LammaIcons.playerAvatar(lane.player.avatarId, lane.player.color, 28)}
          <span class="food-order-title">${esc(lane.player.name)}</span>
          <span class="mini-badge">${lane.orderIdx + 1}/${TARGET_ORDERS}</span>
          ${lane.combo >= 2 && !isPreview ? `<span id="food-combo-${idx}" class="food-combo-pill">🔥 ×${lane.combo}</span>` : ""}
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          <span id="food-err-${idx}" class="mini-badge" style="background:var(--terracotta-soft);color:var(--terracotta);">أخطاء: ${lane.errors}</span>
          <span id="food-time-${idx}" class="timer-pill" style="padding:3px 10px;font-size:0.86rem;">⏱️ ${totalSec.toFixed(1)}ث</span>
        </div>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
        <strong style="font-size:0.94rem;color:var(--ink);">${lane.surprise ? "⚡ طلب مفاجئ: " : "🍔 "}${esc(recipe.name)}</strong>
        ${isPreview ? `
          <div style="display:flex;align-items:center;gap:6px;">
            <span id="food-preview-sec-${idx}" class="streak-badge ${previewSec <= 3 ? "urgent-pulse" : ""}">👀 احفظ الترتيب: ${previewSec}ث</span>
            <button type="button" class="food-skip-btn" data-skip-lane="${idx}">ابدأ الآن ▶</button>
          </div>
        ` : `<span class="mini-badge" style="background:var(--olive-soft);color:var(--olive);">رتّب من اللوطة للفوق!</span>`}
      </div>
      ${isPreview ? `
        <div class="food-preview-track" aria-hidden="true">
          <div id="food-preview-bar-${idx}" class="food-preview-fill ${previewSec <= 5 && previewSec > 3 ? "warn" : (previewSec <= 3 ? "danger" : "")}" style="width:${previewPct}%;"></div>
        </div>` : (lane.rushActive ? `
        <div id="food-rush-wrap-${idx}" class="food-rush-wrap">
          <span id="food-rush-sec-${idx}" class="food-rush-label">⚡ زبون مستعجل: ${rushSec}ث (-3ث مكافأة!)</span>
          <div class="food-preview-track" aria-hidden="true">
            <div id="food-rush-bar-${idx}" class="food-preview-fill danger" style="width:${rushPct}%;"></div>
          </div>
        </div>` : "")}
      <div class="food-middle-row">
        <div class="target-recipe-card ${showHiddenOverlay ? "is-hidden-mode" : ""}">
          ${showHiddenOverlay ? `
            <div class="target-hidden-overlay">
              <div class="target-hidden-icon">🧠</div>
              <div class="target-hidden-text">اختفى الترتيب!<br/>رتّب من اللوطة للفوق</div>
              <div class="target-hidden-slots">${recipeHtml}</div>
            </div>
          ` : recipeHtml}
        </div>
        <div class="burger-plate-zone ${isPreview ? "is-preview" : ""} ${lane.serving ? "is-serving" : ""}">
          ${isPreview ? `<div class="preview-ribbon">الشكل الصحيح (احفظ الترتيب)</div>` : ""}
          <div class="food-steam" aria-hidden="true"><i></i><i></i><i></i></div>
          <div class="plate-base"></div>
          ${plateHtml}
        </div>
      </div>
      <div class="ingredients-pad">${buttonsHtml}</div>`;
  }

  function bindLaneEvents(laneEl) {
    laneEl.querySelectorAll("[data-key]").forEach(function (btn) {
      btn.onclick = function () { tapIngredient(Number(btn.dataset.lane), btn.dataset.key, btn); };
    });
    laneEl.querySelectorAll("[data-skip-lane]").forEach(function (btn) {
      btn.onclick = function () { endPreview(Number(btn.dataset.skipLane)); };
    });
  }

  function updateLaneUi(idx) {
    const laneEl = root && root.querySelector("#food-lane-" + idx);
    if (!laneEl) return;
    const lane = st.lanes[idx];
    laneEl.classList.toggle("surprise-order", lane.surprise);
    laneEl.innerHTML = laneInnerHtml(lane, idx);
    bindLaneEvents(laneEl);
  }

  function render() {
    if (!root || !st) return;
    const esc = window.LammaStore.escapeHtml;
    const players = window.LammaStore.getPlayers();
    const icons = window.LammaIcons;

    if (st.phase === "setup") {
      api.setHeader("تحدي ترتيب الطعام والبرغر", "1–2 لاعبين • شاشة مشتركة");
      const steps = [
        {
          label: "النمط",
          icon: "🔥",
          title: "كيفاش تحب تلعب؟",
          subtitle: "تحدى الوقت وحدك أو سابق صاحبك على نفس الشاشة",
          html: `
            <div class="option-grid">
              <button type="button" class="option-chip ${st.mode === "1p" ? "selected" : ""}" data-mode="1p">⏱️ وحدك ضد الوقت</button>
              <button type="button" class="option-chip gold-sel ${st.mode === "2p" ? "selected" : ""}" data-mode="2p">⚡ سباق لاعبين (شاشة مقسومة)</button>
            </div>`,
        },
        {
          label: "اللاعبون",
          icon: "👨‍🍳",
          title: st.mode === "2p" ? "اختار الشيفين" : "اختار الشيف",
          subtitle: "اضغط على اسم كل لاعب باش يتثبت في الكوزينة",
          html: `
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
                    return `<button type="button" class="option-chip gold-sel ${st.p2Id === p.id ? "selected" : ""}" data-p2="${esc(p.id)}">${icons.playerAvatar(p.avatarId, p.color, 24)} ${esc(p.name)}</button>`;
                  }).join("")}
                </div>
              </div>
            ` : ""}`,
        },
        {
          label: "المستوى",
          icon: "🍔",
          title: "اختار صعوبة الطلبات",
          subtitle: "تظهر الوصفة وبعدها تختفي وترتبها من ذاكرتك!",
          html: `
            <div class="option-grid">
              <button type="button" class="option-chip ${st.diff === "easy" ? "selected" : ""}" data-diff="easy">مبتدئ (3–4 طبقات)</button>
              <button type="button" class="option-chip ${st.diff === "medium" ? "selected" : ""}" data-diff="medium">متوسط (5–7 طبقات)</button>
              <button type="button" class="option-chip gold-sel ${st.diff === "hard" ? "selected" : ""}" data-diff="hard">متقدم (8+ وخلط)</button>
            </div>
            <div>
              <span class="setup-group-label">تحديات الكوزينة الإضافية</span>
              <div class="option-grid">
                <button type="button" class="option-chip gold-sel ${st.rushOrderEnabled ? "selected" : ""}" id="fd-rush-opt">⚡ الزبون المستعجل (${st.rushOrderEnabled ? "مفعّل" : "موقف"})</button>
                <button type="button" class="option-chip gold-sel ${st.shrinkPreviewEnabled ? "selected" : ""}" id="fd-shrink-opt">⏳ ذاكرة سريعة (الوقت يصغر)</button>
              </div>
            </div>`,
        },
      ];

      const wizOpts = {
        accent: "terracotta",
        steps: steps,
        step: st.setupStep,
        dir: st.setupDir,
        startId: "fd-start",
        startLabel: "افتح الكوزينة! 🍔",
        startClass: "pill-btn terracotta-pill btn-lively-glow",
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

      root.querySelectorAll("[data-mode]").forEach(function (b) { b.onclick = function () { window.LammaAudio.click(); st.mode = b.dataset.mode; render(); }; });
      root.querySelectorAll("[data-diff]").forEach(function (b) { b.onclick = function () { window.LammaAudio.click(); st.diff = b.dataset.diff; render(); }; });
      const rushOpt = root.querySelector("#fd-rush-opt");
      if (rushOpt) rushOpt.onclick = function () { window.LammaAudio.click(); st.rushOrderEnabled = !st.rushOrderEnabled; render(); };
      const shrinkOpt = root.querySelector("#fd-shrink-opt");
      if (shrinkOpt) shrinkOpt.onclick = function () { window.LammaAudio.click(); st.shrinkPreviewEnabled = !st.shrinkPreviewEnabled; render(); };
      root.querySelectorAll("[data-p1]").forEach(function (b) {
        b.onclick = function () {
          window.LammaAudio.click();
          const chosen = b.dataset.p1;
          if (st.mode === "2p" && players.length >= 2 && chosen === st.p2Id) st.p2Id = st.p1Id;
          st.p1Id = chosen;
          render();
        };
      });
      root.querySelectorAll("[data-p2]").forEach(function (b) {
        b.onclick = function () {
          window.LammaAudio.click();
          const chosen = b.dataset.p2;
          if (st.mode === "2p" && players.length >= 2 && chosen === st.p1Id) st.p1Id = st.p2Id;
          st.p2Id = chosen;
          render();
        };
      });
      return;
    }

    if (st.phase === "play") {
      api.setHeader("تحدي ترتيب الطعام", st.mode === "2p" ? "أول واحد يكمّل 5 طلبات يربح!" : "كمّل 5 طلبات بأسرع وقت");
      root.innerHTML = `
        <div class="stage-container wide">
          <div class="food-arena ${st.mode === "2p" ? "split-2p" : ""}">
            ${st.lanes.map(function (lane, idx) {
              return `<div id="food-lane-${idx}" class="food-lane ${lane.surprise ? "surprise-order" : ""}">${laneInnerHtml(lane, idx)}</div>`;
            }).join("")}
          </div>
        </div>`;
      root.querySelectorAll(".food-lane").forEach(bindLaneEvents);
      return;
    }

    if (st.phase === "result") {
      const winner = st.lanes[st.winnerIdx];
      const wTime = winner.elapsedMs / 1000 + winner.penaltySec;
      const stars = wTime < (st.diff === "easy" ? 28 : st.diff === "medium" ? 45 : 70) && winner.errors <= 1 ? "⭐⭐⭐" : (winner.errors <= 3 ? "⭐⭐" : "⭐");
      api.setHeader("تحدي ترتيب الطعام", "النتائج");
      root.innerHTML = `
        <div class="stage-container">
          <div class="card-surface results-card">
            <div class="winner-trophy">👨‍🍳</div>
            <h3 class="winner-title">${st.mode === "2p" ? "ربح " + esc(winner.player.name) + "!" : "يعطيك الصحة يا " + esc(winner.player.name) + "!"}</h3>
            ${st.mode === "1p" ? `<div style="font-size:2rem;letter-spacing:4px;">${stars}</div>` : ""}
            <div class="results-table">
              ${st.lanes.map(function (l, i) {
                const t = (l.elapsedMs / 1000 + l.penaltySec).toFixed(1);
                return `
                  <div class="results-row ${i === st.winnerIdx ? "is-winner" : ""}">
                    <div style="display:flex;align-items:center;gap:8px;">
                      ${icons.playerAvatar(l.player.avatarId, l.player.color, 32)}
                      <span>${esc(l.player.name)} (${l.orderIdx}/${TARGET_ORDERS} طلبات)</span>
                    </div>
                    <span>${t}ث • ${l.errors} أخطاء</span>
                  </div>`;
              }).join("")}
            </div>
            <div style="display:flex;gap:10px;width:100%;flex-wrap:wrap;margin-top:6px;">
              ${api.isTournament && api.isTournament() ? `
                <button type="button" id="fd-tourn-next" class="pill-btn gold-pill btn-lively-glow full-w">اللعبة التالية في السهرة ➔</button>
              ` : `
                <button type="button" id="fd-again" class="pill-btn teal-pill" style="flex:1;">نعاودوا 🔁</button>
                <button type="button" id="fd-home" class="pill-btn teal-outline-pill" style="flex:1;">الرئيسية</button>
              `}
            </div>
          </div>
        </div>`;
      const tNext = root.querySelector("#fd-tourn-next");
      if (tNext) tNext.onclick = function () { api.nextTournamentGame(); };
      const agBtn = root.querySelector("#fd-again");
      if (agBtn) agBtn.onclick = function () { window.LammaAudio.click(); resetSetup(); };
      const hmBtn = root.querySelector("#fd-home");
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
    destroy: function () { clearAllTimers(); root = null; api = null; },
  };
})();
