// ============================================================
//  QUESTIONS — PLACEHOLDERS. Replace with your real lists.
// ============================================================
// Each prompt has a list of accepted answers.
//   answer: what shows on screen (and what autocorrect suggests)
//   tier:   shallows (10) | reef (15) | openwater (30) | twilight (60) | midnight (85) | abyss (100)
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
      { answer: "Ms. Anderson",  tier: "shallows" },
      { answer: "Mr. Brown",     tier: "shallows" },
      { answer: "Mrs. Chen",     tier: "reef" },
      { answer: "Mr. Dubois",    tier: "openwater" },
      { answer: "Ms. Evans",     tier: "openwater" },
      { answer: "Mr. Fraser",    tier: "twilight" },
      { answer: "Mme Gagnon",    tier: "twilight" },
      { answer: "Mr. Harris",    tier: "midnight" },
      { answer: "Ms. Ito",       tier: "midnight" },
      { answer: "Mr. Jensen",    tier: "abyss", also: ["Coach Jensen"] },
    ],
  },
  {
    prompt: "Name one of Santa's reindeer",
    answers: [
      { answer: "Rudolph", tier: "shallows" },
      { answer: "Dasher",  tier: "reef" },
      { answer: "Dancer",  tier: "reef" },
      { answer: "Prancer", tier: "openwater" },
      { answer: "Comet",   tier: "openwater" },
      { answer: "Vixen",   tier: "twilight" },
      { answer: "Cupid",   tier: "twilight" },
      { answer: "Donner",  tier: "midnight", also: ["Donder", "Dunder"] },
      { answer: "Blitzen", tier: "midnight", also: ["Blixem"] },
      { answer: "Clarice", tier: "abyss" },
    ],
  },
  {
    prompt: "Name a planet in our solar system",
    answers: [
      { answer: "Earth",   tier: "shallows" },
      { answer: "Mars",    tier: "shallows" },
      { answer: "Jupiter", tier: "reef" },
      { answer: "Saturn",  tier: "reef" },
      { answer: "Venus",   tier: "openwater" },
      { answer: "Mercury", tier: "openwater" },
      { answer: "Neptune", tier: "twilight" },
      { answer: "Uranus",  tier: "midnight" },
    ],
  },
  {
    prompt: "Name a Canadian province or territory",
    answers: [
      { answer: "Ontario",                   tier: "shallows", also: ["ON"] },
      { answer: "British Columbia",          tier: "shallows", also: ["BC"] },
      { answer: "Quebec",                    tier: "reef",     also: ["QC"] },
      { answer: "Alberta",                   tier: "reef",     also: ["AB"] },
      { answer: "Manitoba",                  tier: "openwater" },
      { answer: "Saskatchewan",              tier: "openwater" },
      { answer: "Nova Scotia",               tier: "openwater", also: ["NS"] },
      { answer: "New Brunswick",             tier: "twilight",  also: ["NB"] },
      { answer: "Prince Edward Island",      tier: "twilight",  also: ["PEI"] },
      { answer: "Newfoundland and Labrador", tier: "twilight",  also: ["Newfoundland", "Labrador", "NL"] },
      { answer: "Yukon",                     tier: "midnight" },
      { answer: "Northwest Territories",     tier: "midnight",  also: ["NWT"] },
      { answer: "Nunavut",                   tier: "abyss" },
    ],
  },
  {
    prompt: "Name a colour of the rainbow",
    answers: [
      { answer: "Red",    tier: "shallows" },
      { answer: "Blue",   tier: "shallows" },
      { answer: "Green",  tier: "reef" },
      { answer: "Yellow", tier: "reef" },
      { answer: "Orange", tier: "openwater" },
      { answer: "Purple", tier: "twilight" },
      { answer: "Violet", tier: "midnight" },
      { answer: "Indigo", tier: "abyss" },
    ],
  },
  {
    prompt: "Name a gift from \"The Twelve Days of Christmas\"",
    answers: [
      { answer: "A partridge in a pear tree", tier: "shallows", also: ["Partridge", "Pear tree"] },
      { answer: "Five golden rings",   tier: "reef",      also: ["Golden rings", "Gold rings"] },
      { answer: "Two turtle doves",    tier: "reef",      also: ["Turtle doves", "Turtle dove"] },
      { answer: "Three French hens",   tier: "openwater", also: ["French hens"] },
      { answer: "Four calling birds",  tier: "twilight",  also: ["Calling birds", "Colly birds"] },
      { answer: "Six geese a-laying",  tier: "twilight",  also: ["Geese a laying", "Geese"] },
      { answer: "Twelve drummers drumming", tier: "twilight", also: ["Drummers drumming", "Drummers"] },
      { answer: "Seven swans a-swimming", tier: "midnight", also: ["Swans a swimming", "Swans"] },
      { answer: "Eight maids a-milking",  tier: "midnight", also: ["Maids a milking", "Maids"] },
      { answer: "Nine ladies dancing",    tier: "abyss",    also: ["Ladies dancing", "Ladies"] },
      { answer: "Ten lords a-leaping",    tier: "abyss",    also: ["Lords a leaping", "Lords"] },
      { answer: "Eleven pipers piping",   tier: "abyss",    also: ["Pipers piping", "Pipers"] },
    ],
  },
  {
    prompt: "Name a Winter Olympic sport",
    answers: [
      { answer: "Hockey",            tier: "shallows", also: ["Ice hockey"] },
      { answer: "Skiing",            tier: "shallows", also: ["Alpine skiing", "Downhill skiing"] },
      { answer: "Figure skating",    tier: "reef" },
      { answer: "Snowboarding",      tier: "reef" },
      { answer: "Speed skating",     tier: "openwater" },
      { answer: "Curling",           tier: "openwater" },
      { answer: "Bobsleigh",         tier: "twilight", also: ["Bobsled", "Bobsledding"] },
      { answer: "Ski jumping",       tier: "twilight" },
      { answer: "Short track",       tier: "twilight", also: ["Short track speed skating"] },
      { answer: "Luge",              tier: "midnight" },
      { answer: "Cross-country skiing", tier: "midnight", also: ["Cross country"] },
      { answer: "Freestyle skiing",  tier: "midnight", also: ["Moguls", "Aerials"] },
      { answer: "Skeleton",          tier: "abyss" },
      { answer: "Biathlon",          tier: "abyss" },
      { answer: "Nordic combined",   tier: "abyss" },
    ],
  },
];
