/* Web Audio API Sound Effects + Local Offline Meme Soundboard with Auto Synth Fallback */
window.LammaAudio = (function () {
  let ctx = null;

  // Mood-mapped local bundled meme sounds (100% offline inside assets/sounds/)
  const MEME_CATALOG = [
    {
      key: "nice",
      file: "assets/sounds/nice.mp3",
      label: "نايس!",
      emoji: "👌",
      mood: "إنجاز وضربة حلوة",
      hint: "طبق جاهز • إجابة صحيحة • مطابقة ذاكرة",
      color: "#1C7C54",
      soft: "#E2F6EC",
      vibeMs: 28,
    },
    {
      key: "shocked",
      file: "assets/sounds/shocked.mp3",
      label: "صدمة!",
      emoji: "😱",
      mood: "كشف ومفاجأة",
      hint: "كشف الجاسوس • تعادل • كش ملك • تبديل صف",
      color: "#4834A6",
      soft: "#EFEAFF",
      vibeMs: 75,
    },
    {
      key: "fahh",
      file: "assets/sounds/fahh.mp3",
      label: "فاه!",
      emoji: "😂",
      mood: "غلطة ووقت وفى",
      hint: "مكوّن برغر غلط • خطأ • نفاد الوقت",
      color: "#D94826",
      soft: "#FFE8DE",
      vibeMs: 65,
    },
    {
      key: "hee_hee",
      file: "assets/sounds/hee_hee.mp3",
      label: "هي هي!",
      emoji: "🎉",
      mood: "فوز واحتفال",
      hint: "الفوز في أي لعبة • هروب اللي برا السالفة",
      color: "#C48614",
      soft: "#FFF3D2",
      vibeMs: 85,
    },
  ];

  const MEME_MAP = {};
  const audioCache = {};
  const audioFailed = {};

  MEME_CATALOG.forEach(function (entry) {
    MEME_MAP[entry.key] = entry;
    try {
      const a = new Audio();
      a.preload = "auto";
      a.src = entry.file;
      a.addEventListener("error", function () {
        audioFailed[entry.key] = true;
      });
      audioCache[entry.key] = a;
    } catch (_) {
      audioFailed[entry.key] = true;
    }
  });

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function isSoundOn() {
    return !window.LammaStore || window.LammaStore.getSettings().soundEnabled !== false;
  }

  function isMemeOn() {
    return !window.LammaStore || window.LammaStore.getSettings().memeSoundsEnabled !== false;
  }

  function vibrate(ms) {
    if (window.LammaStore && window.LammaStore.getSettings().vibrationEnabled === false) return;
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.vibrate === "function") {
        window.AndroidBridge.vibrate(ms);
      } else if (navigator.vibrate) {
        navigator.vibrate(ms);
      }
    } catch (_) {}
  }

  function tone(freq, duration, type, volume, startOffset) {
    if (!isSoundOn()) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime + (startOffset || 0);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume || 0.12, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function sweep(f1, f2, duration, type, volume, startOffset) {
    if (!isSoundOn()) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime + (startOffset || 0);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(f1, now);
    osc.frequency.exponentialRampToValueAtTime(f2, now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume || 0.1, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  // Automatic Web Audio API synthesized fallback when a bundled MP3 is missing or fails
  function synthMemeFallback(key) {
    if (key === "nice") {
      tone(980, 0.04, "square", 0.06, 0);
      tone(587.33, 0.09, "triangle", 0.11, 0.05);
      tone(880, 0.18, "triangle", 0.13, 0.12);
    } else if (key === "shocked") {
      sweep(190, 46, 0.42, "sawtooth", 0.16, 0);
      tone(92, 0.36, "triangle", 0.18, 0);
    } else if (key === "fahh") {
      sweep(360, 110, 0.48, "sawtooth", 0.11, 0);
      sweep(240, 95, 0.44, "square", 0.05, 0.05);
    } else if (key === "hee_hee") {
      tone(659.25, 0.09, "triangle", 0.12, 0);
      tone(987.77, 0.11, "triangle", 0.13, 0.09);
      sweep(880, 1318.5, 0.16, "sine", 0.12, 0.2);
    }
  }

  function stopAllMemes() {
    Object.keys(audioCache).forEach(function (k) {
      try {
        const a = audioCache[k];
        a.pause();
        a.currentTime = 0;
      } catch (_) {}
    });
  }

  function playMeme(key, fallbackFn, opts) {
    const entry = MEME_MAP[key];
    if (!entry) return false;
    if (!isSoundOn()) return false;

    const ignoreMute = opts && opts.force;
    if (!isMemeOn() && !ignoreMute) {
      if (typeof fallbackFn === "function") fallbackFn();
      return false;
    }

    vibrate(entry.vibeMs || 35);

    const a = audioCache[key];
    if (!a || audioFailed[key]) {
      synthMemeFallback(key);
      return true;
    }

    try {
      a.pause();
      a.currentTime = 0;
      a.volume = 0.92;
      const p = a.play();
      if (p && typeof p.catch === "function") {
        p.catch(function () {
          // Graceful fallback to synthesized tone on playback error
          synthMemeFallback(key);
        });
      }
      return true;
    } catch (_) {
      synthMemeFallback(key);
      return true;
    }
  }

  const sfx = {
    click: function () {
      tone(520, 0.055, "triangle", 0.08);
      vibrate(14);
    },
    flip: function () {
      sweep(300, 560, 0.09, "sine", 0.07);
      vibrate(12);
    },
    reveal: function () {
      tone(440, 0.09, "triangle", 0.09, 0);
      tone(660, 0.14, "triangle", 0.1, 0.07);
      vibrate(20);
    },
    place: function () {
      tone(290, 0.06, "triangle", 0.12);
      vibrate(16);
    },
    capture: function () {
      sweep(380, 140, 0.12, "sawtooth", 0.09);
      vibrate(32);
    },
    check: function () {
      tone(740, 0.12, "square", 0.06, 0);
      tone(587, 0.16, "square", 0.06, 0.11);
      vibrate(55);
    },
    correct: function () {
      tone(523.25, 0.11, "triangle", 0.11, 0);
      tone(659.25, 0.11, "triangle", 0.11, 0.08);
      tone(783.99, 0.18, "triangle", 0.12, 0.16);
      vibrate(26);
    },
    match: function () {
      tone(587.33, 0.1, "sine", 0.12, 0);
      tone(880, 0.22, "sine", 0.13, 0.09);
      vibrate(24);
    },
    bonus: function () {
      tone(660, 0.08, "triangle", 0.1, 0);
      tone(880, 0.08, "triangle", 0.1, 0.06);
      tone(1046.5, 0.18, "triangle", 0.12, 0.12);
      vibrate(28);
    },
    wrong: function () {
      sweep(210, 120, 0.22, "sawtooth", 0.09);
      vibrate(65);
    },
    tick: function () {
      tone(880, 0.035, "sine", 0.05);
    },
    alarm: function () {
      tone(620, 0.12, "square", 0.07, 0);
      tone(440, 0.16, "square", 0.07, 0.14);
      vibrate(75);
    },
    win: function () {
      tone(523.25, 0.14, "triangle", 0.12, 0);
      tone(659.25, 0.14, "triangle", 0.12, 0.11);
      tone(783.99, 0.14, "triangle", 0.12, 0.22);
      tone(1046.5, 0.38, "triangle", 0.14, 0.34);
      vibrate(90);
    },
  };

  return Object.assign({}, sfx, {
    MEME_CATALOG: MEME_CATALOG,
    meme: function (key, fallbackNameOrFn, opts) {
      const fb = typeof fallbackNameOrFn === "string" ? sfx[fallbackNameOrFn] : fallbackNameOrFn;
      return playMeme(key, fb, opts);
    },
    stopAllMemes: stopAllMemes,
    isMemeEnabled: isMemeOn,
  });
})();
