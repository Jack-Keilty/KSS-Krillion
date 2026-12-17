// ============================================================
//  GAME SETTINGS — edit these
// ============================================================
window.KSS_CONFIG = {
  title: "KSS Krillion",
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
// line: false = no tier line on screen for this tier (the krill still dives its points).
window.KSS_TIERS = {
  plankton:           { name: "Plankton",      points: 10,  color: "#93a2c1" },
  too_clever:         { name: "Too Clever",          points: 15,  color: "#e4a266", line: false },
  schoolar:           { name: "Schoolar",    points: 30,  color: "#7be0fb" },
  rare:               { name: "Rare", points: 60,  color: "#ec5f59" },
  deep_cut:           { name: "Deep Cut", points: 85,  color: "#987cf7" },
  one_in_a_krillion:  { name: "One in a Krillion",     points: 100, color: "#f8d377" },
};
window.KSS_TIER_ORDER = ["plankton", "too_clever", "schoolar", "rare", "deep_cut", "one_in_a_krillion"];
