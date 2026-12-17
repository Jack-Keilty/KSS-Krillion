// ============================================================
//  GAME SETTINGS — edit these
// ============================================================
window.KSS_CONFIG = {
  title: "KSS Deep Dive",
  secondsPerPrompt: 40,
  promptsPerGame: 7,
  metersPerPoint: 10,

  // true  = the projector shows each answer the moment a player locks it in
  // false = the projector shows "Locked in" and reveals answers when time is up
  // (the host can flip this during the game)
  liveAnswersOnScreen: true,

  // How the Chromebooks talk to your computer:
  //   "peerjs"   – Chromebooks connect straight to the host page. No accounts needed.
  //   "firebase" – uses the Firebase config below (needs an adult's Firebase project).
  //   "local"    – everything in tabs of ONE browser on ONE computer (testing only).
  sync: "peerjs",

  // PeerJS room name. Must be unique to your game: if you copy this project for a
  // different event, change it. Letters, numbers and dashes only.
  peerRoom: "kss-dive-b00v2gr1sw",

  // Firebase web config (only used when sync is "firebase"), e.g.
  // firebase: {
  //   apiKey: "...",
  //   authDomain: "kss-dive.firebaseapp.com",
  //   databaseURL: "https://kss-dive-default-rtdb.firebaseio.com",
  //   projectId: "kss-dive",
  //   appId: "..."
  // },
  firebase: null,
};

// Rarity tiers. Answers in questions.js use the key on the left.
window.KSS_TIERS = {
  shallows:  { name: "Shallows",      points: 10,  color: "#94a3b8" },
  reef:      { name: "Reef",          points: 15,  color: "#14b8a6" },
  openwater: { name: "Open Water",    points: 30,  color: "#3b82f6" },
  twilight:  { name: "Twilight Zone", points: 60,  color: "#a855f7" },
  midnight:  { name: "Midnight Zone", points: 85,  color: "#f97316" },
  abyss:     { name: "The Abyss",     points: 100, color: "#eab308" },
};
window.KSS_TIER_ORDER = ["shallows", "reef", "openwater", "twilight", "midnight", "abyss"];
