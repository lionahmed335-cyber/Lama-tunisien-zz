/* Surprise Reaction Montage Overlay — Synced big meme image + sound with strict anti-spam cooldown */
window.LammaMontage = (function () {
  const COOLDOWN_MS = 12000;
  let lastShownAt = 0;
  let activeEl = null;
  let hideTimer = null;

  const CATALOG = {
    suspect: {
      img: "images/memes/meme_suspect.jpg",
      sound: "shocked",
      fallback: "check",
      caption: "أعرف إنك إنت!",
      badge: "كشف خطير 👀",
      accent: "#B82E2E",
      durationMs: 1850,
    },
    smug: {
      img: "images/memes/meme_smug.jpg",
      sound: "evil_laugh",
      fallback: "win",
      caption: "العب غيرها!",
      badge: "مكر وهروب 😈",
      accent: "#6B21A8",
      durationMs: 2100,
    },
    peace: {
      img: "images/memes/meme_peace.jpg",
      sound: "mercy",
      fallback: "alarm",
      caption: "تقبّل القدر بسلام...",
      badge: "صوت الرحمة 🌅",
      accent: "#C48614",
      durationMs: 2250,
    },
    wtf: {
      img: "images/memes/meme_wtf.jpg",
      sound: "what_wtf",
      fallback: "wrong",
      caption: "شنو صار توا؟!",
      badge: "صدمة الكبرى 🤯",
      accent: "#D94826",
      durationMs: 1800,
    },
  };

  // Preload all montage images offline
  Object.keys(CATALOG).forEach(function (k) {
    try {
      const im = new Image();
      im.src = CATALOG[k].img;
    } catch (_) {}
  });

  function isEnabled() {
    if (!window.LammaStore) return true;
    const s = window.LammaStore.getSettings();
    return s.memeSoundsEnabled !== false && s.soundEnabled !== false;
  }

  function hide() {
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
    if (activeEl && activeEl.parentNode) {
      activeEl.parentNode.removeChild(activeEl);
    }
    activeEl = null;
  }

  /**
   * Show a surprise montage overlay synchronized with its paired meme sound.
   * Returns true if the montage fired (including its sound), false if skipped by cooldown/chance/mute.
   */
  function trigger(key, opts) {
    const entry = CATALOG[key];
    if (!entry) return false;
    const options = opts || {};
    const force = Boolean(options.force);

    if (!force) {
      if (!isEnabled()) return false;
      const now = Date.now();
      if (now - lastShownAt < COOLDOWN_MS) return false;
      if (typeof options.chance === "number" && Math.random() > options.chance) return false;
    }

    lastShownAt = Date.now();
    hide();

    // Play paired sound synced with the montage entry
    if (window.LammaAudio && !options.silent) {
      window.LammaAudio.meme(entry.sound, entry.fallback, {
        force: force,
        volume: typeof options.volume === "number" ? options.volume : 0.9,
      });
    }

    const esc = window.LammaStore ? window.LammaStore.escapeHtml : function (t) { return String(t || ""); };
    const caption = options.caption || entry.caption;
    const badge = options.badge || entry.badge;
    const dur = options.durationMs || entry.durationMs;

    const el = document.createElement("div");
    el.className = "lamma-montage-overlay montage-" + key;
    el.style.setProperty("--mtg-accent", entry.accent);
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = `
      <div class="mtg-flash"></div>
      <div class="mtg-vignette"></div>
      <div class="mtg-card">
        <span class="mtg-badge">${esc(badge)}</span>
        <div class="mtg-img-frame">
          <img src="${entry.img}" alt="" class="mtg-img" />
        </div>
        <div class="mtg-caption">${esc(caption)}</div>
      </div>`;

    document.body.appendChild(el);
    activeEl = el;

    hideTimer = setTimeout(function () {
      if (!activeEl) return;
      activeEl.classList.add("is-leaving");
      const leaving = activeEl;
      hideTimer = setTimeout(function () {
        if (leaving.parentNode) leaving.parentNode.removeChild(leaving);
        if (activeEl === leaving) activeEl = null;
        hideTimer = null;
      }, 280);
    }, Math.max(900, dur - 280));

    return true;
  }

  return {
    CATALOG: CATALOG,
    trigger: trigger,
    hide: hide,
  };
})();
