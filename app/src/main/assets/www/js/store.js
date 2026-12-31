/* Persistent localStorage Store & Shared Helpers */
window.LammaStore = (function () {
  const STORAGE_KEY = "lamma_tunsiya_state_v1";

  const PLAYER_COLORS = [
    "#0F7B82", // Turquoise
    "#C95D3A", // Terracotta
    "#D49A2A", // Saffron Gold
    "#3F7D48", // Olive
    "#8E3B6E", // Tunisian Plum
    "#2B5F9E", // Mediterranean Blue
    "#B82E2E", // Crimson
    "#6B5344", // Walnut
  ];

  const DEFAULT_PLAYERS = [
    { id: "p1", name: "يوسف", avatarId: 0, color: PLAYER_COLORS[0], wins: 0, gameWins: {} },
    { id: "p2", name: "مريم", avatarId: 1, color: PLAYER_COLORS[1], wins: 0, gameWins: {} },
    { id: "p3", name: "أمين", avatarId: 2, color: PLAYER_COLORS[2], wins: 0, gameWins: {} },
    { id: "p4", name: "سلمى", avatarId: 3, color: PLAYER_COLORS[3], wins: 0, gameWins: {} },
  ];

  const DEFAULT_STATE = {
    version: 2,
    players: DEFAULT_PLAYERS,
    settings: {
      soundEnabled: true,
      memeSoundsEnabled: true,
      vibrationEnabled: true,
      uiMode: "light", // "light" (Royal White & Gold) | "dark" (Obsidian Velvet & Gold)
      bgTheme: "classic",
      voiceEnabled: true,
      voiceCharacterId: "ammar",
      sfxVolume: 0.9,
      memeVolume: 0.92,
      memeFrequency: "balanced", // "rare" | "balanced" | "often"
      reducedMotion: false,
      tutorialsSkipped: {},
    },
    stats: {
      matchesPlayed: 0,
      bestFoodTimeMs: null,
      bestQuizScore: 0,
      bestMemoryScore: 0,
    },
    customOutloopWords: [],
    savedChess: null,
  };

  let state = load();

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function clamp01(v, fallback) {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(0, Math.min(1, n));
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.players) || parsed.players.length < 2) {
        return clone(DEFAULT_STATE);
      }
      const freq = parsed.settings?.memeFrequency;
      return {
        version: 2,
        players: parsed.players.slice(0, 8).map(function (p, i) {
          return {
            id: String(p.id || "p" + (i + 1)),
            name: String(p.name || "لاعب " + (i + 1)).slice(0, 18),
            avatarId: Number.isInteger(p.avatarId) ? p.avatarId % 8 : i % 8,
            color: p.color || PLAYER_COLORS[i % PLAYER_COLORS.length],
            wins: Math.max(0, Number(p.wins) || 0),
            gameWins: p.gameWins && typeof p.gameWins === "object" ? Object.assign({}, p.gameWins) : {},
          };
        }),
        settings: {
          soundEnabled: parsed.settings?.soundEnabled !== false,
          memeSoundsEnabled: parsed.settings?.memeSoundsEnabled !== false,
          vibrationEnabled: parsed.settings?.vibrationEnabled !== false,
          uiMode: parsed.settings?.uiMode === "dark" ? "dark" : "light",
          bgTheme: parsed.settings?.bgTheme || "classic",
          voiceEnabled: parsed.settings?.voiceEnabled !== false,
          voiceCharacterId: parsed.settings?.voiceCharacterId || "ammar",
          sfxVolume: clamp01(parsed.settings?.sfxVolume, 0.9),
          memeVolume: clamp01(parsed.settings?.memeVolume, 0.92),
          memeFrequency: (freq === "rare" || freq === "often") ? freq : "balanced",
          reducedMotion: Boolean(parsed.settings?.reducedMotion),
          tutorialsSkipped: parsed.settings?.tutorialsSkipped || {},
        },
        stats: {
          matchesPlayed: Math.max(0, Number(parsed.stats?.matchesPlayed) || 0),
          bestFoodTimeMs: parsed.stats?.bestFoodTimeMs || null,
          bestQuizScore: Math.max(0, Number(parsed.stats?.bestQuizScore) || 0),
          bestMemoryScore: Math.max(0, Number(parsed.stats?.bestMemoryScore) || 0),
        },
        customOutloopWords: Array.isArray(parsed.customOutloopWords)
          ? parsed.customOutloopWords.map(function (w) { return String(w).trim(); }).filter(Boolean).slice(0, 80)
          : [],
        savedChess: parsed.savedChess && typeof parsed.savedChess === "object" ? parsed.savedChess : null,
      };
    } catch (_) {
      return clone(DEFAULT_STATE);
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function getPlayers() {
    return state.players;
  }

  function getPlayer(id) {
    return state.players.find(function (p) { return p.id === id; }) || state.players[0];
  }

  function setPlayers(playersList) {
    state.players = playersList.slice(0, 8).map(function (p) {
      return Object.assign({ gameWins: {} }, p, {
        gameWins: p.gameWins && typeof p.gameWins === "object" ? p.gameWins : {},
      });
    });
    save();
  }

  function addWins(winnerIds, amount, gameId) {
    const inc = amount || 1;
    const set = new Set(Array.isArray(winnerIds) ? winnerIds : [winnerIds]);
    state.players.forEach(function (p) {
      if (set.has(p.id)) {
        p.wins += inc;
        if (gameId) {
          if (!p.gameWins || typeof p.gameWins !== "object") p.gameWins = {};
          p.gameWins[gameId] = (Number(p.gameWins[gameId]) || 0) + 1;
        }
      }
    });
    state.stats.matchesPlayed += 1;
    save();
  }

  function getPlayerTitle(player, isOverallLeader) {
    if (!player) return "";
    const gw = player.gameWins || {};
    const pairs = [
      { id: "food", count: Number(gw.food) || 0, title: "ملك البريك 🍔" },
      { id: "outloop", count: Number(gw.outloop) || 0, title: "المتخفي الأسطوري 🕵️" },
      { id: "chess", count: Number(gw.chess) || 0, title: "أستاذ الشطرنج ♟️" },
      { id: "quiz", count: Number(gw.quiz) || 0, title: "موسوعة الحلبة 🧠" },
      { id: "memory", count: Number(gw.memory) || 0, title: "ذاكرة الفولاذ 🃏" },
    ].sort(function (a, b) { return b.count - a.count; });
    if (isOverallLeader && (player.wins || 0) >= 3) return "زعيم السهرة 👑";
    if (pairs[0].count >= 1) return pairs[0].title;
    if ((player.wins || 0) >= 1) return "نجم صاعد ✨";
    return "حاضر للسهرة 🎉";
  }

  function incrementMatchPlayed() {
    state.stats.matchesPlayed += 1;
    save();
  }

  function resetScores() {
    state.players.forEach(function (p) {
      p.wins = 0;
      p.gameWins = {};
    });
    state.stats.matchesPlayed = 0;
    state.stats.bestFoodTimeMs = null;
    state.stats.bestQuizScore = 0;
    state.stats.bestMemoryScore = 0;
    save();
  }

  function getSettings() {
    return state.settings;
  }

  function getStats() {
    return state.stats;
  }

  function updateStats(patch) {
    Object.assign(state.stats, patch);
    save();
  }

  function toggleSound() {
    state.settings.soundEnabled = !state.settings.soundEnabled;
    save();
    return state.settings.soundEnabled;
  }

  function toggleMemeSounds() {
    state.settings.memeSoundsEnabled = !state.settings.memeSoundsEnabled;
    save();
    return state.settings.memeSoundsEnabled;
  }

  function toggleVibration() {
    state.settings.vibrationEnabled = !state.settings.vibrationEnabled;
    save();
    return state.settings.vibrationEnabled;
  }

  function setSfxVolume(v) {
    state.settings.sfxVolume = clamp01(v, 0.9);
    save();
    return state.settings.sfxVolume;
  }

  function setMemeVolume(v) {
    state.settings.memeVolume = clamp01(v, 0.92);
    save();
    return state.settings.memeVolume;
  }

  function setMemeFrequency(freq) {
    state.settings.memeFrequency = (freq === "rare" || freq === "often") ? freq : "balanced";
    save();
    return state.settings.memeFrequency;
  }

  function toggleReducedMotion() {
    state.settings.reducedMotion = !state.settings.reducedMotion;
    save();
    return state.settings.reducedMotion;
  }

  function setUiMode(mode) {
    state.settings.uiMode = mode === "dark" ? "dark" : "light";
    save();
    return state.settings.uiMode;
  }

  function setBgTheme(themeId) {
    state.settings.bgTheme = themeId || "classic";
    save();
    return state.settings.bgTheme;
  }

  function toggleVoice() {
    state.settings.voiceEnabled = !state.settings.voiceEnabled;
    save();
    return state.settings.voiceEnabled;
  }

  function setVoiceCharacter(charId) {
    state.settings.voiceCharacterId = charId || "ammar";
    save();
    return state.settings.voiceCharacterId;
  }

  function isTutorialSkipped(gameId) {
    return Boolean(state.settings.tutorialsSkipped[gameId]);
  }

  function setTutorialSkipped(gameId, skipped) {
    state.settings.tutorialsSkipped[gameId] = Boolean(skipped);
    save();
  }

  function getCustomWords() {
    return state.customOutloopWords.slice();
  }

  function addCustomWord(word) {
    const clean = String(word || "").trim().slice(0, 28);
    if (!clean) return false;
    if (state.customOutloopWords.includes(clean)) return false;
    if (state.customOutloopWords.length >= 80) return false;
    state.customOutloopWords.push(clean);
    save();
    return true;
  }

  function removeCustomWord(word) {
    state.customOutloopWords = state.customOutloopWords.filter(function (w) { return w !== word; });
    save();
  }

  function saveChessMatch(snapshot) {
    state.savedChess = snapshot || null;
    save();
  }

  function getSavedChessMatch() {
    return state.savedChess;
  }

  function clearSavedChessMatch() {
    state.savedChess = null;
    save();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + ":" + (r < 10 ? "0" : "") + r;
  }

  function uid() {
    return "p_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
  }

  return {
    PLAYER_COLORS: PLAYER_COLORS,
    getPlayers: getPlayers,
    getPlayer: getPlayer,
    setPlayers: setPlayers,
    addWins: addWins,
    getPlayerTitle: getPlayerTitle,
    incrementMatchPlayed: incrementMatchPlayed,
    resetScores: resetScores,
    getSettings: getSettings,
    getStats: getStats,
    updateStats: updateStats,
    toggleSound: toggleSound,
    toggleMemeSounds: toggleMemeSounds,
    toggleVibration: toggleVibration,
    setSfxVolume: setSfxVolume,
    setMemeVolume: setMemeVolume,
    setMemeFrequency: setMemeFrequency,
    toggleReducedMotion: toggleReducedMotion,
    setUiMode: setUiMode,
    setBgTheme: setBgTheme,
    toggleVoice: toggleVoice,
    setVoiceCharacter: setVoiceCharacter,
    isTutorialSkipped: isTutorialSkipped,
    setTutorialSkipped: setTutorialSkipped,
    getCustomWords: getCustomWords,
    addCustomWord: addCustomWord,
    removeCustomWord: removeCustomWord,
    saveChessMatch: saveChessMatch,
    getSavedChessMatch: getSavedChessMatch,
    clearSavedChessMatch: clearSavedChessMatch,
    escapeHtml: escapeHtml,
    shuffle: shuffle,
    formatTime: formatTime,
    uid: uid,
  };
})();
