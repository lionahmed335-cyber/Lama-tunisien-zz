/* Web Audio API Sound Effects + Local Offline Meme Soundboard (17 bundled MP3s) with Auto Synth Fallback */
window.LammaAudio = (function () {
  let ctx = null;
  let comboPreviewStep = 0;

  // Mood-mapped Soundboard catalog displayed in the Meme modal (100% offline in assets/sounds/)
  const MEME_CATALOG = [
    {
      key: "round_start",
      file: "assets/sounds/round_start.mp3",
      label: "بداية الجولة!",
      emoji: "🚀",
      mood: "انطلاقة حماسية",
      hint: "بداية أي لعبة أو جولة جديدة",
      color: "#1F4E78",
      soft: "#E4EFFA",
      vibeMs: 45,
    },
    {
      key: "suspense",
      file: "assets/sounds/suspense.mp3",
      label: "توتر!",
      emoji: "⏳",
      mood: "ترقّب وإثارة",
      hint: "التصويت في برا السالفة • آخر لحظات حفظ الطعام",
      color: "#5B21B6",
      soft: "#F1EBFF",
      vibeMs: 40,
    },
    {
      key: "combo_cycle",
      file: "assets/sounds/combo_1.mp3",
      label: "كومبو ×1→8!",
      emoji: "🔥",
      mood: "حماس متصاعد",
      hint: "اضغط متواصل لرفع الدرجة (الطعام • الأسئلة • الذاكرة)",
      color: "#D97706",
      soft: "#FEF3C7",
      vibeMs: 28,
      isComboPad: true,
    },
    {
      key: "burger_eggplant",
      file: "assets/sounds/burger_eggplant.mp3",
      label: "باذنجان برغر!",
      emoji: "🍔",
      mood: "لمسة أسطورية",
      hint: "إكمال برغر أو طلب مفاجئ في ترتيب الطعام",
      color: "#9A3412",
      soft: "#FFEDD5",
      vibeMs: 60,
    },
    {
      key: "nice",
      file: "assets/sounds/nice.mp3",
      label: "نايس!",
      emoji: "👌",
      mood: "إنجاز وضربة حلوة",
      hint: "طبق جاهز • إجابة صحيحة • مطابقة زوج",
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
      hint: "كشف اللي برا السالفة • كش ملك • تبديل صف",
      color: "#4834A6",
      soft: "#EFEAFF",
      vibeMs: 75,
    },
    {
      key: "slap",
      file: "assets/sounds/slap.mp3",
      label: "صفعة! أوه!",
      emoji: "👋",
      mood: "ضربة قاضية",
      hint: "أكل قطعة كبيرة في الشطرنج • قلب كرت غلط بالذاكرة",
      color: "#BE123C",
      soft: "#FFE4E6",
      vibeMs: 55,
    },
    {
      key: "fahh",
      file: "assets/sounds/fahh.mp3",
      label: "فاه!",
      emoji: "😂",
      mood: "غلطة ووقت وفى",
      hint: "مكوّن برغر غلط • إجابة غلط • نفاد الوقت",
      color: "#D94826",
      soft: "#FFE8DE",
      vibeMs: 65,
    },
    {
      key: "evil_laugh",
      file: "assets/sounds/evil_laugh.mp3",
      label: "ضحكة شريرة!",
      emoji: "😈",
      mood: "مكر وهروب",
      hint: "هروب اللي برا السالفة أو خطف الجولة بالتخمين",
      color: "#6B21A8",
      soft: "#F3E8FF",
      vibeMs: 70,
    },
    {
      key: "hee_hee",
      file: "assets/sounds/hee_hee.mp3",
      label: "هي هي!",
      emoji: "🎉",
      mood: "فوز واحتفال",
      hint: "الفوز في أي لعبة واحتفال النصر",
      color: "#C48614",
      soft: "#FFF3D2",
      vibeMs: 85,
    },
    {
      key: "mercy",
      file: "assets/sounds/mercy.mp3",
      label: "صوت الرحمة",
      emoji: "🌅",
      mood: "تقبّل القدر",
      hint: "كش مات • الاستسلام • خسارة درامية",
      color: "#92400E",
      soft: "#FEF3C7",
      vibeMs: 70,
    },
    {
      key: "what_wtf",
      file: "assets/sounds/what_wtf.mp3",
      label: "شنو هذا؟!",
      emoji: "🤯",
      mood: "صدمة غير متوقعة",
      hint: "انكسار كومبو قوي • أكل الملكة • تصويت غلط",
      color: "#991B1B",
      soft: "#FEE2E2",
      vibeMs: 80,
    },
  ];

  // Full preload list including all 8 escalating combo ladder clips
  const EXTRA_SOUNDS = [];
  for (let i = 1; i <= 8; i++) {
    EXTRA_SOUNDS.push({
      key: "combo_" + i,
      file: "assets/sounds/combo_" + i + ".mp3",
      vibeMs: Math.min(55, 18 + i * 4),
    });
  }

  const MEME_MAP = {};
  const audioCache = {};
  const audioFailed = {};

  function registerAudio(entry) {
    MEME_MAP[entry.key] = entry;
    if (entry.isComboPad) return;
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
  }

  MEME_CATALOG.forEach(registerAudio);
  EXTRA_SOUNDS.forEach(registerAudio);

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
    if (key.indexOf("combo_") === 0) {
      const lvl = Math.max(1, Math.min(8, Number(key.split("_")[1]) || 1));
      const base = 392 * Math.pow(1.09, lvl - 1);
      tone(base, 0.08, "triangle", 0.12, 0);
      tone(base * 1.25, 0.12, "sine", 0.11, 0.055);
      return;
    }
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
    } else if (key === "round_start") {
      tone(130, 0.24, "sawtooth", 0.16, 0);
      tone(65, 0.38, "triangle", 0.18, 0);
    } else if (key === "suspense") {
      sweep(140, 520, 0.75, "sawtooth", 0.07, 0);
    } else if (key === "slap") {
      sweep(420, 90, 0.1, "sawtooth", 0.18, 0);
      tone(620, 0.09, "triangle", 0.1, 0.09);
    } else if (key === "evil_laugh") {
      [340, 310, 290, 260, 230].forEach(function (f, idx) {
        tone(f, 0.08, "sawtooth", 0.08, idx * 0.09);
      });
    } else if (key === "burger_eggplant") {
      tone(523.25, 0.1, "triangle", 0.12, 0);
      tone(659.25, 0.1, "triangle", 0.12, 0.1);
      tone(783.99, 0.22, "triangle", 0.14, 0.2);
    } else if (key === "mercy") {
      tone(261.63, 0.32, "sine", 0.12, 0);
      tone(329.63, 0.42, "triangle", 0.1, 0.18);
      tone(392.0, 0.55, "sine", 0.1, 0.36);
    } else if (key === "what_wtf") {
      sweep(180, 560, 0.14, "sawtooth", 0.14, 0);
      sweep(540, 120, 0.22, "square", 0.08, 0.18);
    }
  }

  function stopMeme(key) {
    const a = audioCache[key];
    if (!a) return;
    try {
      a.pause();
      a.currentTime = 0;
    } catch (_) {}
  }

  function stopAllMemes() {
    Object.keys(audioCache).forEach(function (k) {
      stopMeme(k);
    });
  }

  function playMeme(key, fallbackFn, opts) {
    if (key === "combo_cycle") {
      comboPreviewStep = (comboPreviewStep % 8) + 1;
      return playMeme("combo_" + comboPreviewStep, fallbackFn, opts);
    }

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
      a.volume = opts && typeof opts.volume === "number" ? opts.volume : 0.92;
      const p = a.play();
      if (p && typeof p.catch === "function") {
        p.catch(function () {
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
    combo: function (level, fallbackNameOrFn, opts) {
      const lvl = Math.max(1, Math.min(8, Math.round(Number(level) || 1)));
      const fb = typeof fallbackNameOrFn === "string" ? sfx[fallbackNameOrFn] : fallbackNameOrFn;
      return playMeme("combo_" + lvl, fb, opts);
    },
    stopMeme: stopMeme,
    stopAllMemes: stopAllMemes,
    isMemeEnabled: isMemeOn,
  });
})();
