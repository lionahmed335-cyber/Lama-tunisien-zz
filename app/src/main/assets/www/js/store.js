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
    { id: "p1", name: "يوسف", avatarId: 0, color: PLAYER_COLORS[0], wins: 0 },
    { id: "p2", name: "مريم", avatarId: 1, color: PLAYER_COLORS[1], wins: 0 },
    { id: "p3", name: "أمين", avatarId: 2, color: PLAYER_COLORS[2], wins: 0 },
    { id: "p4", name: "سلمى", avatarId: 3, color: PLAYER_COLORS[3], wins: 0 },
  ];

  const DEFAULT_STATE = {
    version: 1,
    players: DEFAULT_PLAYERS,
    settings: {
      soundEnabled: true,
      memeSoundsEnabled: true,
      vibrationEnabled: true,
      bgTheme: "classic",
      voiceEnabled: true,
      voiceCharacterId: "ammar",
      tutorialsSkipped: {},
    },
    stats: {
      matchesPlayed: 0,
      bestFoodTimeMs: null,
      bestQuizScore: 0,
      bestMemoryScore: 0,
    },
  };

  let state = load();

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.players) || parsed.players.length < 2) {
        return clone(DEFAULT_STATE);
      }
      return {
        version: 1,
        players: parsed.players.slice(0, 8).map(function (p, i) {
          return {
            id: String(p.id || "p" + (i + 1)),
            name: String(p.name || "لاعب " + (i + 1)).slice(0, 18),
            avatarId: Number.isInteger(p.avatarId) ? p.avatarId % 8 : i % 8,
            color: p.color || PLAYER_COLORS[i % PLAYER_COLORS.length],
            wins: Math.max(0, Number(p.wins) || 0),
          };
        }),
        settings: {
          soundEnabled: parsed.settings?.soundEnabled !== false,
          memeSoundsEnabled: parsed.settings?.memeSoundsEnabled !== false,
          vibrationEnabled: parsed.settings?.vibrationEnabled !== false,
          bgTheme: parsed.settings?.bgTheme || "classic",
          voiceEnabled: parsed.settings?.voiceEnabled !== false,
          voiceCharacterId: parsed.settings?.voiceCharacterId || "ammar",
          tutorialsSkipped: parsed.settings?.tutorialsSkipped || {},
        },
        stats: {
          matchesPlayed: Math.max(0, Number(parsed.stats?.matchesPlayed) || 0),
          bestFoodTimeMs: parsed.stats?.bestFoodTimeMs || null,
          bestQuizScore: Math.max(0, Number(parsed.stats?.bestQuizScore) || 0),
          bestMemoryScore: Math.max(0, Number(parsed.stats?.bestMemoryScore) || 0),
        },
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
    state.players = playersList.slice(0, 8);
    save();
  }

  function addWins(winnerIds, amount) {
    const inc = amount || 1;
    const set = new Set(Array.isArray(winnerIds) ? winnerIds : [winnerIds]);
    state.players.forEach(function (p) {
      if (set.has(p.id)) p.wins += inc;
    });
    state.stats.matchesPlayed += 1;
    save();
  }

  function incrementMatchPlayed() {
    state.stats.matchesPlayed += 1;
    save();
  }

  function resetScores() {
    state.players.forEach(function (p) { p.wins = 0; });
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
    incrementMatchPlayed: incrementMatchPlayed,
    resetScores: resetScores,
    getSettings: getSettings,
    getStats: getStats,
    updateStats: updateStats,
    toggleSound: toggleSound,
    toggleMemeSounds: toggleMemeSounds,
    toggleVibration: toggleVibration,
    setBgTheme: setBgTheme,
    toggleVoice: toggleVoice,
    setVoiceCharacter: setVoiceCharacter,
    isTutorialSkipped: isTutorialSkipped,
    setTutorialSkipped: setTutorialSkipped,
    escapeHtml: escapeHtml,
    shuffle: shuffle,
    formatTime: formatTime,
    uid: uid,
  };
})();
