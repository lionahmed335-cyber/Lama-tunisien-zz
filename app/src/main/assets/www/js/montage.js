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
      sound: "shocked",
      fallback: "wrong",
      caption: "شنو صار توا؟!",
      badge: "صدمة كبرى 🤯",
      accent: "#D94826",
      durationMs: 1800,
    },
    tired: {
      img: "images/memes/meme_tired.jpg",
      sound: "slap",
      fallback: "wrong",
      caption: "يا ربي شنو هذا...",
      badge: "تعبنا والله 😅",
      accent: "#475569",
      durationMs: 1950,
    },
    tom: {
      img: "images/memes/meme_tom.jpg",
      sound: "evil_laugh",
      fallback: "win",
      caption: "كل شيء تحت السيطرة!",
      badge: "مكر وأستاذية 😼",
      accent: "#1D4ED8",
      durationMs: 2100,
    },
    mj: {
      img: "images/memes/meme_mj.jpg",
      sound: "hee_hee",
      fallback: "win",
      caption: "هي هي! أسطورة!",
      badge: "احتفال ناري ✨",
      accent: "#B45309",
      durationMs: 2050,
    },
    bw_shock: {
      img: "images/memes/meme_bw_shock.jpg",
      sound: "shocked",
      fallback: "check",
      caption: "مستحيل اللي صار!!",
      badge: "صدمة العمر 😳",
      accent: "#1F2937",
      durationMs: 1950,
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
  function getFreqConfig() {
    const f = window.LammaStore ? window.LammaStore.getSettings().memeFrequency : "balanced";
    if (f === "rare") return { cooldownMs: 28000, mult: 0.55 };
    if (f === "often") return { cooldownMs: 4500, mult: 1.4 };
    return { cooldownMs: COOLDOWN_MS, mult: 1.0 };
  }

  function trigger(key, opts) {
    const entry = CATALOG[key];
    if (!entry) return false;
    const options = opts || {};
    const force = Boolean(options.force);

    if (!force) {
      if (!isEnabled()) return false;
      const cfg = getFreqConfig();
      const now = Date.now();
      if (now - lastShownAt < cfg.cooldownMs) return false;
      if (typeof options.chance === "number") {
        const effChance = Math.min(1, options.chance * cfg.mult);
        if (Math.random() > effChance) return false;
      }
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
