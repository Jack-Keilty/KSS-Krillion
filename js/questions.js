// ============================================================
//  QUESTIONS — PLACEHOLDERS. Replace with your real lists.
// ============================================================
// Each prompt has a list of accepted answers.
//   answer: what shows on screen (and what autocorrect suggests)
//   tier:   plankton (10) | too_clever (15) | schoolar (30) | rare (60) | deep_cut (85) | one_in_a_krillion (100)
//   also:   (optional) other spellings / nicknames that count as an exact match
// Matching ignores capitals, punctuation, accents, a leading "the/a/an",
// and titles like Mr / Mrs / Ms / Dr — so "mr smith" matches "Mr. Smith".
// Anything not on the list scores 0 unless the host accepts it by hand.
// The game uses the first `promptsPerGame` prompts (see config.js).

window.KSS_QUESTIONS = [
  {
    prompt: "Name a KSS staff member",
    answers: [
      // PLACEHOLDER NAMES — swap in the real staff list
      { answer: "Ms. Anderson",  tier: "plankton" },
      { answer: "Mr. Brown",     tier: "plankton" },
      { answer: "Mrs. Chen",     tier: "too_clever" },
      { answer: "Mr. Dubois",    tier: "schoolar" },
      { answer: "Ms. Evans",     tier: "schoolar" },
      { answer: "Mr. Fraser",    tier: "rare" },
      { answer: "Mme Gagnon",    tier: "rare" },
      { answer: "Mr. Harris",    tier: "deep_cut" },
      { answer: "Ms. Ito",       tier: "deep_cut" },
      { answer: "Mr. Jensen",    tier: "one_in_a_krillion", also: ["Coach Jensen"] },
    ],
  },
  {
    prompt: "Name one of Santa's reindeer",
    answers: [
      { answer: "Rudolph", tier: "plankton" },
      { answer: "Dasher",  tier: "too_clever" },
      { answer: "Dancer",  tier: "too_clever" },
      { answer: "Prancer", tier: "schoolar" },
      { answer: "Comet",   tier: "schoolar" },
      { answer: "Vixen",   tier: "rare" },
      { answer: "Cupid",   tier: "rare" },
      { answer: "Donner",  tier: "deep_cut", also: ["Donder", "Dunder"] },
      { answer: "Blitzen", tier: "deep_cut", also: ["Blixem"] },
      { answer: "Clarice", tier: "one_in_a_krillion" },
    ],
  },
  {
    prompt: "Name a planet in our solar system",
    answers: [
      { answer: "Earth",   tier: "plankton" },
      { answer: "Mars",    tier: "plankton" },
      { answer: "Jupiter", tier: "too_clever" },
      { answer: "Saturn",  tier: "too_clever" },
      { answer: "Venus",   tier: "schoolar" },
      { answer: "Mercury", tier: "schoolar" },
      { answer: "Neptune", tier: "rare" },
      { answer: "Uranus",  tier: "deep_cut" },
    ],
  },
  {
    prompt: "Name a Canadian province or territory",
    answers: [
      { answer: "Ontario",                   tier: "plankton", also: ["ON"] },
      { answer: "British Columbia",          tier: "plankton", also: ["BC"] },
      { answer: "Quebec",                    tier: "too_clever",     also: ["QC"] },
      { answer: "Alberta",                   tier: "too_clever",     also: ["AB"] },
      { answer: "Manitoba",                  tier: "schoolar" },
      { answer: "Saskatchewan",              tier: "schoolar" },
      { answer: "Nova Scotia",               tier: "schoolar", also: ["NS"] },
      { answer: "New Brunswick",             tier: "rare",  also: ["NB"] },
      { answer: "Prince Edward Island",      tier: "rare",  also: ["PEI"] },
      { answer: "Newfoundland and Labrador", tier: "rare",  also: ["Newfoundland", "Labrador", "NL"] },
      { answer: "Yukon",                     tier: "deep_cut" },
      { answer: "Northwest Territories",     tier: "deep_cut",  also: ["NWT"] },
      { answer: "Nunavut",                   tier: "one_in_a_krillion" },
    ],
  },
  {
    prompt: "Name a colour of the rainbow",
    answers: [
      { answer: "Red",    tier: "plankton" },
      { answer: "Blue",   tier: "plankton" },
      { answer: "Green",  tier: "too_clever" },
      { answer: "Yellow", tier: "too_clever" },
      { answer: "Orange", tier: "schoolar" },
      { answer: "Purple", tier: "rare" },
      { answer: "Violet", tier: "deep_cut" },
      { answer: "Indigo", tier: "one_in_a_krillion" },
    ],
  },
  {
    prompt: "Name a gift from \"The Twelve Days of Christmas\"",
    answers: [
      { answer: "A partridge in a pear tree", tier: "plankton", also: ["Partridge", "Pear tree"] },
      { answer: "Five golden rings",   tier: "too_clever",      also: ["Golden rings", "Gold rings"] },
      { answer: "Two turtle doves",    tier: "too_clever",      also: ["Turtle doves", "Turtle dove"] },
      { answer: "Three French hens",   tier: "schoolar", also: ["French hens"] },
      { answer: "Four calling birds",  tier: "rare",  also: ["Calling birds", "Colly birds"] },
      { answer: "Six geese a-laying",  tier: "rare",  also: ["Geese a laying", "Geese"] },
      { answer: "Twelve drummers drumming", tier: "rare", also: ["Drummers drumming", "Drummers"] },
      { answer: "Seven swans a-swimming", tier: "deep_cut", also: ["Swans a swimming", "Swans"] },
      { answer: "Eight maids a-milking",  tier: "deep_cut", also: ["Maids a milking", "Maids"] },
      { answer: "Nine ladies dancing",    tier: "one_in_a_krillion",    also: ["Ladies dancing", "Ladies"] },
      { answer: "Ten lords a-leaping",    tier: "one_in_a_krillion",    also: ["Lords a leaping", "Lords"] },
      { answer: "Eleven pipers piping",   tier: "one_in_a_krillion",    also: ["Pipers piping", "Pipers"] },
    ],
  },
  {
    prompt: "Name a Winter Olympic sport",
    answers: [
      { answer: "Hockey",            tier: "plankton", also: ["Ice hockey"] },
      { answer: "Skiing",            tier: "plankton", also: ["Alpine skiing", "Downhill skiing"] },
      { answer: "Figure skating",    tier: "too_clever" },
      { answer: "Snowboarding",      tier: "too_clever" },
      { answer: "Speed skating",     tier: "schoolar" },
      { answer: "Curling",           tier: "schoolar" },
      { answer: "Bobsleigh",         tier: "rare", also: ["Bobsled", "Bobsledding"] },
      { answer: "Ski jumping",       tier: "rare" },
      { answer: "Short track",       tier: "rare", also: ["Short track speed skating"] },
      { answer: "Luge",              tier: "deep_cut" },
      { answer: "Cross-country skiing", tier: "deep_cut", also: ["Cross country"] },
      { answer: "Freestyle skiing",  tier: "deep_cut", also: ["Moguls", "Aerials"] },
      { answer: "Skeleton",          tier: "one_in_a_krillion" },
      { answer: "Biathlon",          tier: "one_in_a_krillion" },
      { answer: "Nordic combined",   tier: "one_in_a_krillion" },
    ],
  },
];
