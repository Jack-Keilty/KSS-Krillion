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
    // Tiers are a first guess from how much students see each role: change any of them.
    // A last name counts on its own, except ones two staff share (Chambers, Hamilton,
    // MacPherson, Rose, Watson): for those the player is asked for a first name.
    answers: [
      { answer: "Nermine Abed",              tier: "rare", also: ["Abed"] },  // French
      { answer: "Gareth Alexander",          tier: "one_in_a_krillion", also: ["Alexander"] },  // Hospitality
      { answer: "Lauren Anderson",           tier: "deep_cut", also: ["Anderson"] },  // LPS
      { answer: "Denis Aseltine",            tier: "deep_cut", also: ["Aseltine"] },  // ACW
      { answer: "Mackenzie Ash",             tier: "rare", also: ["Ash"] },  // French, History, Math
      { answer: "Andrea Ata",                tier: "rare", also: ["Ata"] },  // History
      { answer: "Tanisha Bates",             tier: "one_in_a_krillion", also: ["Bates"] },
      { answer: "Chris Bartolo",             tier: "rare", also: ["Christopher Bartolo", "Bartolo"] },  // Tech
      { answer: "Rachel Bearse",             tier: "rare", also: ["Bearse"] },  // French, Math
      { answer: "Adam Bonsall",              tier: "rare", also: ["Bonsall"] },  // Tech
      { answer: "Katherine Brouillard",      tier: "deep_cut", also: ["Brouillard"] },  // ELL
      { answer: "Cassandra Buckley",         tier: "rare", also: ["Buckley"] },  // Science
      { answer: "Grant Campbell",            tier: "deep_cut", also: ["Campbell"] },  // STC
      { answer: "Kelli Caravan",             tier: "schoolar", also: ["Caravan"] },  // Head of Arts, Computers, Business
      { answer: "Marc Carriere",             tier: "too_clever", also: ["Carriere"] },  // Physical Education
      { answer: "Kelly Cathcart",            tier: "rare", also: ["Cathcart"] },  // Math
      { answer: "Deidre Chambers",           tier: "schoolar" },  // Social Worker
      { answer: "Jordan Chambers",           tier: "deep_cut" },  // STC
      { answer: "Greg Coens",                tier: "rare", also: ["Gregory Coens", "Coens"] },  // Social Science
      { answer: "Harrison Cohrs",            tier: "rare", also: ["Cohrs"] },  // Tech
      { answer: "Ryan Clement",              tier: "rare", also: ["Clement"] },  // English
      { answer: "Kyle Compeau",              tier: "rare", also: ["Compeau"] },  // Social Science
      { answer: "Madeline Corsi",            tier: "rare", also: ["Corsi"] },  // Math
      { answer: "Tim Cross",                 tier: "rare", also: ["Timothy Cross", "Cross"] },  // Science
      { answer: "Jackie Decker",             tier: "rare", also: ["Jacqueline Decker", "Decker"] },  // Math/Science
      { answer: "Luke Delva",                tier: "rare", also: ["Delva"] },  // Math
      { answer: "Ben Draper",                tier: "deep_cut", also: ["Benjamin Draper", "Draper"] },  // SCS
      { answer: "Stephan Duncan",            tier: "rare", also: ["Stephen Duncan", "Duncan"] },  // English
      { answer: "Angela Evans",              tier: "plankton", also: ["Evans"] },  // Acting Vice-Principal
      { answer: "Hala Fam",                  tier: "rare", also: ["Fam"] },  // Math
      { answer: "Beverly Farahani",          tier: "rare", also: ["Farahani"] },  // Math
      { answer: "Tamiko Ferguson",           tier: "schoolar", also: ["Ferguson"] },  // Head of Student Support & Special Program
      { answer: "Rachel Forbes",             tier: "rare", also: ["Forbes"] },  // Art
      { answer: "Beth Ford",                 tier: "rare", also: ["Ford"] },  // English
      { answer: "Kevin Fraser",              tier: "rare", also: ["Fraser"] },  // Drama, English
      { answer: "Kurt Funkenhauser",         tier: "deep_cut", also: ["Funkenhauser"] },  // STC
      { answer: "Wes Garrod",                tier: "schoolar", also: ["Wesley Garrod", "Garrod"] },  // Co-op/Guidance
      { answer: "Emilie Gauthier-Jolliffe",  tier: "schoolar", also: ["Gauthier-Jolliffe", "Gauthier"] },  // Lead Student Success Teacher
      { answer: "Tania Gillespie",           tier: "too_clever", also: ["Gillespie"] },  // Reception
      { answer: "Jillian Glatt",             tier: "rare", also: ["Glatt"] },  // Art
      { answer: "Katherine Graham-Burra",    tier: "rare", also: ["Graham-Burra", "Graham"] },  // French, Social Sciences
      { answer: "Jessica Grennan",           tier: "rare", also: ["Grennan"] },  // English/Science
      { answer: "Julia Hale",                tier: "rare", also: ["Hale"] },  // Spanish, LPS
      { answer: "Chris Hall",                tier: "deep_cut", also: ["Christopher Hall", "Hall"] },  // STC
      { answer: "Emma Jane Hamilton",        tier: "deep_cut", also: ["Emma Hamilton"] },  // ACW
      { answer: "Meg Hamilton",              tier: "deep_cut", also: ["Megan Hamilton"] },  // STC
      { answer: "David Hannah",              tier: "schoolar", also: ["Hannah"] },  // Head of English
      { answer: "Cole Harrison-Priddle",     tier: "rare", also: ["Harrison-Priddle", "Harrison"] },  // Business
      { answer: "Elisabeth Hiscock",         tier: "rare", also: ["Elizabeth Hiscock", "Hiscock"] },  // English
      { answer: "Jenny Ho",                  tier: "rare", also: ["Ho"] },  // English
      { answer: "Stephanie Howie",           tier: "schoolar", also: ["Howie"] },  // Head of Social Sciences
      { answer: "Helena Huskilson",          tier: "schoolar", also: ["Huskilson"] },  // Guidance / LPS
      { answer: "Karen Irvine",              tier: "too_clever", also: ["Irvine"] },  // Library
      { answer: "Kim James",                 tier: "too_clever", also: ["James"] },  // Physical Education
      { answer: "Meaghan Kirby",             tier: "rare", also: ["Kirby"] },  // Social Sciences, French
      { answer: "Grace Knight",              tier: "rare", also: ["Knight"] },  // Culinary Arts
      { answer: "Megan Koob",                tier: "rare", also: ["Koob"] },  // French
      { answer: "Robert Laird",              tier: "rare", also: ["Rob Laird", "Laird"] },  // Math
      { answer: "Laura Li",                  tier: "rare", also: ["Li"] },  // Languages/Social Science
      { answer: "David Loken",               tier: "rare", also: ["Loken"] },  // Science
      { answer: "Amanda MacDonald",          tier: "deep_cut", also: ["MacDonald"] },  // Student Services Clerk
      { answer: "Taylor Macpherson",         tier: "rare" },  // English
      { answer: "Tracy MacVicar",            tier: "too_clever", also: ["MacVicar"] },  // Office Manager
      { answer: "Haley Marando",             tier: "one_in_a_krillion", also: ["Marando"] },
      { answer: "Lynne Mason",               tier: "one_in_a_krillion", also: ["Mason"] },  // Budget
      { answer: "Michelle McLachlin",        tier: "schoolar", also: ["McLachlin"] },  // IB Coordinator, Co-op
      { answer: "Deidre MacPherson",         tier: "rare" },  // Geography
      { answer: "Matt McLeod",               tier: "schoolar", also: ["Matthew McLeod", "McLeod"] },  // Tech Head & Guidance
      { answer: "Rachel Minor",              tier: "rare", also: ["Minor"] },  // Science/Math
      { answer: "Sarah Mobach",              tier: "rare", also: ["Mobach"] },  // Chemistry/Science/Math
      { answer: "Ruth Moore",                tier: "too_clever", also: ["Moore"] },  // Attendance
      { answer: "Chris Morrow",              tier: "plankton", also: ["Christopher Morrow", "Morrow"] },  // Vice-Principal
      { answer: "Kyla Munro",                tier: "rare", also: ["Munro"] },  // Art
      { answer: "Ryan Poling",               tier: "schoolar", also: ["Poling"] },  // Head of Mathematics
      { answer: "Melissa Randle",            tier: "schoolar", also: ["Randle"] },  // Head of Science
      { answer: "Amanda Rodriguez",          tier: "rare", also: ["Rodriguez"] },  // French, Phys. Ed.
      { answer: "Amy Rose",                  tier: "schoolar" },  // Head of Student Services
      { answer: "Fraser Rose",               tier: "deep_cut" },  // Radio
      { answer: "Dylan Rowden",              tier: "rare", also: ["Rowden"] },  // History
      { answer: "Sarah Runciman",            tier: "rare", also: ["Runciman"] },  // English
      { answer: "Morgann Rymal",             tier: "rare", also: ["Rymal"] },  // English, Art
      { answer: "Griffin Sawchuk",           tier: "rare", also: ["Sawchuk"] },  // Math/Science/Phys. Ed
      { answer: "Darren Seymour",            tier: "plankton", also: ["Seymour"] },  // Principal
      { answer: "Cal Steele",                tier: "deep_cut", also: ["Steele"] },  // Summit
      { answer: "Gregory Thome",             tier: "rare", also: ["Greg Thome", "Thome"] },  // History, Law
      { answer: "Holly Thompson",            tier: "rare", also: ["Thompson"] },  // Tech
      { answer: "Kim Thorne",                tier: "one_in_a_krillion", also: ["Thorne"] },  // English (on leave)
      { answer: "Janice Tremblay",           tier: "rare", also: ["Tremblay"] },  // Social Science
      { answer: "Justin Veri",               tier: "rare", also: ["Veri"] },  // Social Science
      { answer: "Josh Vivian",               tier: "rare", also: ["Joshua Vivian", "Vivian"] },  // English
      { answer: "Adam Watson",               tier: "rare" },  // English
      { answer: "Thomas Watson",             tier: "rare" },  // Math/Science
      { answer: "Brandon Watt",              tier: "too_clever", also: ["Watt"] },  // Physical Education, Science
      { answer: "Julie Way",                 tier: "rare", also: ["Way"] },  // Science
      { answer: "Javen Wilson",              tier: "rare", also: ["Wilson"] },  // Tech
      { answer: "Eric Witherspoon",          tier: "rare", also: ["Witherspoon"] },  // Math/Science
      { answer: "Alina Yusufzai",            tier: "rare", also: ["Yusufzai"] },  // English, History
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
