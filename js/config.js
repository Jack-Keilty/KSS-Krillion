// ============================================================
//  GAME SETTINGS — edit these
// ============================================================
window.KSS_CONFIG = {
  title: "KSS Krillion",
  secondsPerPrompt: 30,
  promptsPerGame: 7,
  metersPerPoint: 10,

  // The school Chromebooks ask websites for "reduced motion", which would switch off the bubble
  // transitions and other effects. false = play every animation anyway (best for the show);
  // true = respect that setting with gentler, still versions.
  respectReducedMotion: false,

  // true  = the projector shows each answer the moment a player locks it in
  // false = the projector shows "Locked in" and reveals answers when time is up
  // (the host can flip this during the game)
  liveAnswersOnScreen: true,

  // How the devices talk to each other:
  //   "auto"     – Firebase as soon as a config is pasted below, PeerJS until then.
  //   "firebase" – everything goes through Firebase (works on networks that block PeerJS).
  //   "peerjs"   – devices connect straight to the host page. No accounts needed.
  //   "local"    – everything in tabs of ONE browser on ONE computer (testing only).
  sync: "auto",

  // Most audience phones at once. Firebase's free plan allows 100 connections and the main
  // game uses 4 (host, projector, two Chromebooks), which leaves 96.
  audienceMax: 96,

  // PeerJS room name, also used to name the audience game's data in Firebase.
  // Letters, numbers and dashes only.
  peerRoom: "kss-dive-b00v2gr1sw",

  // Firebase web config. Paste the whole object from the Firebase console here,
  // replacing null. It must include databaseURL. For example:
  // firebase: {
  //   apiKey: "...",
  //   authDomain: "kss-dive.firebaseapp.com",
  //   databaseURL: "https://kss-dive-default-rtdb.firebaseio.com",
  //   projectId: "kss-dive",
  //   storageBucket: "...",
  //   messagingSenderId: "...",
  //   appId: "..."
  // },
  firebase: {
    apiKey: "AIzaSyAGlEcQFezR0bFlpI_lospa8-yRoMmuojE",
    authDomain: "kss-krillion.firebaseapp.com",
    databaseURL: "https://kss-krillion-default-rtdb.firebaseio.com",
    projectId: "kss-krillion",
    storageBucket: "kss-krillion.firebasestorage.app",
    messagingSenderId: "887788161196",
    appId: "1:887788161196:web:b67770dee7bece8ae73709",
  },
};

// Rarity tiers. Answers in questions.js use the key on the left.
// line: false = no tier line on screen for this tier (the krill still dives its points).
window.KSS_TIERS = {
  plankton:           { name: "Plankton",      points: 10,  color: "#93a2c1" },
  too_clever:         { name: "Too Clever",          points: 15,  color: "#e4a266", line: false },
  schooler:           { name: "Schooler",    points: 30,  color: "#7be0fb" },
  rare:               { name: "Rare", points: 60,  color: "#ec5f59" },
  deep_cut:           { name: "Deep Cut", points: 85,  color: "#987cf7" },
  one_in_a_krillion:  { name: "One in a Krillion",     points: 100, color: "#f8d377" },
};
window.KSS_TIER_ORDER = ["plankton", "too_clever", "schooler", "rare", "deep_cut", "one_in_a_krillion"];
