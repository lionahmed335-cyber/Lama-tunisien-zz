/* Multi-Character Offline Voice Guide Engine (Android TTS + Web Speech + Synth Cadence Fallback) */
window.LammaVoice = (function () {
  const CHARACTERS = [
    {
      id: "ammar",
      name: "عمّار الحكواتي",
      tag: "صوت عميق ودافي",
      avatarId: 0,
      color: "#0B6B73",
      pitch: 0.78,
      rate: 0.90,
      greeting: "أهلاً بيكم في لمة تونسية! أنا عمّار، باش نشرحلكم اللعبة خطوة بخطوة!",
      cadence: [220, 261.6, 293.7, 246.9],
    },
    {
      id: "mariem",
      name: "مريم الحماسية",
      tag: "صوت مشرق وحيوي",
      avatarId: 1,
      color: "#D94826",
      pitch: 1.28,
      rate: 1.04,
      greeting: "يا هلا! أنا مريم، حضّروا روحكم للتحدي والضحك!",
      cadence: [392, 493.9, 587.3, 659.3],
    },
    {
      id: "hamadi",
      name: "حمّادي الكوميدي",
      tag: "صوت مرح وسريع",
      avatarId: 2,
      color: "#D49A2A",
      pitch: 1.04,
      rate: 1.15,
      greeting: "مرحباً يا جماعة! أنا حمّادي، ردوا بالكم تغلطوا!",
      cadence: [329.6, 440, 392, 523.3],
    },
    {
      id: "nour",
      name: "نور الهادية",
      tag: "صوت واضح ومرتب",
      avatarId: 3,
      color: "#4834A6",
      pitch: 1.16,
      rate: 0.88,
      greeting: "أهلاً، أنا نور. ركّزوا معايا شوية وتفهموا القوانين الكل في لحظة!",
      cadence: [293.7, 349.2, 440, 392],
    },
  ];

  let speaking = false;
  let speakingTimer = null;
  let stateCb = null;
  let audioCtx = null;

  function getCharacter(id) {
    return CHARACTERS.find(function (c) { return c.id === id; }) || CHARACTERS[0];
  }

  function getSelectedCharacter() {
    const id = window.LammaStore ? window.LammaStore.getSettings().voiceCharacterId : "ammar";
    return getCharacter(id);
  }

  function isVoiceOn() {
    if (!window.LammaStore) return true;
    const s = window.LammaStore.getSettings();
    return s.soundEnabled !== false && s.voiceEnabled !== false;
  }

  function notify(val) {
    speaking = Boolean(val);
    if (stateCb) stateCb(speaking);
  }

  function clearSpeakingTimer() {
    if (speakingTimer) {
      clearTimeout(speakingTimer);
      speakingTimer = null;
    }
  }

  function playCadenceFallback(ch) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume().catch(function () {});
      const base = audioCtx.currentTime;
      ch.cadence.forEach(function (freq, i) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = ch.id === "hamadi" ? "triangle" : (ch.id === "ammar" ? "sine" : "triangle");
        const start = base + i * 0.11;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(0.09, start + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + 0.16);
      });
    } catch (_) {}
  }

  function stop() {
    clearSpeakingTimer();
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.stopSpeech === "function") {
        window.AndroidBridge.stopSpeech();
      }
    } catch (_) {}
    try {
      if (window.speechSynthesis && typeof window.speechSynthesis.cancel === "function") {
        window.speechSynthesis.cancel();
      }
    } catch (_) {}
    notify(false);
  }

  function speak(text, charId, opts) {
    const clean = String(text || "").trim();
    if (!clean) return false;
    const force = opts && opts.force;
    if (!force && !isVoiceOn()) return false;
    if (window.LammaStore && window.LammaStore.getSettings().soundEnabled === false) return false;

    const ch = charId ? getCharacter(charId) : getSelectedCharacter();
    stop();

    // 1. Native offline Android TextToSpeech bridge (works fully offline on phones/tablets)
    try {
      if (
        window.AndroidBridge &&
        typeof window.AndroidBridge.isTtsReady === "function" &&
        window.AndroidBridge.isTtsReady() &&
        typeof window.AndroidBridge.speak === "function"
      ) {
        window.AndroidBridge.speak(clean, ch.pitch, ch.rate);
        notify(true);
        const estMs = Math.min(7000, Math.max(1600, clean.length * 72 / ch.rate));
        speakingTimer = setTimeout(function () { notify(false); }, estMs);
        return true;
      }
    } catch (_) {}

    // 2. Web Speech API fallback (for browser previews with Arabic voices)
    try {
      if ("speechSynthesis" in window && typeof window.SpeechSynthesisUtterance === "function") {
        const u = new SpeechSynthesisUtterance(clean);
        const voices = window.speechSynthesis.getVoices() || [];
        const arVoice = voices.find(function (v) { return /^ar[-_]TN/i.test(v.lang); })
          || voices.find(function (v) { return /^ar/i.test(v.lang); });
        if (arVoice) {
          u.voice = arVoice;
          u.lang = arVoice.lang;
          u.pitch = ch.pitch;
          u.rate = ch.rate;
          u.onstart = function () { notify(true); };
          u.onend = function () { notify(false); };
          u.onerror = function () { notify(false); };
          window.speechSynthesis.speak(u);
          return true;
        }
      }
    } catch (_) {}

    // 3. Always-distinct melodic character tone fallback (never silent or broken!)
    playCadenceFallback(ch);
    notify(true);
    speakingTimer = setTimeout(function () { notify(false); }, 850);
    return true;
  }

  function speakGreeting(charId) {
    const ch = charId ? getCharacter(charId) : getSelectedCharacter();
    return speak(ch.greeting, ch.id, { force: true });
  }

  return {
    CHARACTERS: CHARACTERS,
    getCharacter: getCharacter,
    getSelectedCharacter: getSelectedCharacter,
    isVoiceEnabled: isVoiceOn,
    isSpeaking: function () { return speaking; },
    onStateChange: function (cb) { stateCb = cb; },
    speak: speak,
    speakGreeting: speakGreeting,
    stop: stop,
  };
})();
