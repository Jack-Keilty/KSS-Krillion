// ============================================================
//  QUESTIONS — PLACEHOLDERS. Replace with your real lists.
// ============================================================
// Each prompt has a list of accepted answers.
//   answer: what shows on screen (and what autocorrect suggests)
//   tier:   plankton (10) | too_clever (15) | schooler (30) | rare (60) | deep_cut (85) | one_in_a_krillion (100)
//   also:   (optional) other spellings / nicknames that count as an exact match
// Matching ignores capitals, punctuation, accents, a leading "the/a/an",
// and titles like Mr / Mrs / Ms / Dr — so "mr smith" matches "Mr. Smith".
// Anything not on the list scores 0 unless the host accepts it by hand.
// The game uses the first `promptsPerGame` prompts (see config.js).

window.KSS_QUESTIONS = [
  {
    prompt: "Name a KSS staff member",
    // Classroom teachers of core subjects (English, Math, Science, French, Phys. Ed.) are Plankton;
    // other classroom teachers and department heads are Schooler.
    // A last name counts on its own, except ones two staff share (Chambers, Hamilton,
    // MacPherson, Rose, Watson): for those the player is asked for a first name.
    answers: [
      { answer: "Nermine Abed",              tier: "plankton", also: ["Abed"] },  // French
      { answer: "Gareth Alexander",          tier: "schooler", also: ["Alexander"] },  // Hospitality
      { answer: "Lauren Anderson",           tier: "deep_cut", also: ["Anderson"] },  // LPS
      { answer: "Denis Aseltine",            tier: "deep_cut", also: ["Aseltine"] },  // ACW
      { answer: "Mackenzie Ash",             tier: "plankton", also: ["Ash"] },  // French, History, Math
      { answer: "Andrea Ata",                tier: "schooler", also: ["Ata"] },  // History
      { answer: "Tanisha Bates",             tier: "deep_cut", also: ["Bates"] },
      { answer: "Chris Bartolo",             tier: "schooler", also: ["Christopher Bartolo", "Bartolo"] },  // Tech
      { answer: "Rachel Bearse",             tier: "plankton", also: ["Bearse"] },  // French, Math
      { answer: "Adam Bonsall",              tier: "schooler", also: ["Bonsall"] },  // Tech
      { answer: "Katherine Brouillard",      tier: "deep_cut", also: ["Brouillard"] },  // ELL
      { answer: "Cassandra Buckley",         tier: "plankton", also: ["Buckley"] },  // Science
      { answer: "Grant Campbell",            tier: "deep_cut", also: ["Campbell"] },  // STC
      { answer: "Kelli Caravan",             tier: "schooler", also: ["Caravan"] },  // Head of Arts, Computers, Business
      { answer: "Marc Carriere",             tier: "plankton", also: ["Carriere"] },  // Physical Education
      { answer: "Kelly Cathcart",            tier: "plankton", also: ["Cathcart"] },  // Math
      { answer: "Deidre Chambers",           tier: "rare" },  // Social Worker
      { answer: "Jordan Chambers",           tier: "deep_cut" },  // STC
      { answer: "Greg Coens",                tier: "schooler", also: ["Gregory Coens", "Coens"] },  // Social Science
      { answer: "Harrison Cohrs",            tier: "schooler", also: ["Cohrs"] },  // Tech
      { answer: "Ryan Clement",              tier: "plankton", also: ["Clement"] },  // English
      { answer: "Kyle Compeau",              tier: "schooler", also: ["Compeau"] },  // Social Science
      { answer: "Madeline Corsi",            tier: "plankton", also: ["Corsi"] },  // Math
      { answer: "Tim Cross",                 tier: "plankton", also: ["Timothy Cross", "Cross"] },  // Science
      { answer: "Jackie Decker",             tier: "plankton", also: ["Jacqueline Decker", "Decker"] },  // Math/Science
      { answer: "Luke Delva",                tier: "plankton", also: ["Delva"] },  // Math
      { answer: "Ben Draper",                tier: "deep_cut", also: ["Benjamin Draper", "Draper"] },  // SCS
      { answer: "Stephan Duncan",            tier: "plankton", also: ["Stephen Duncan", "Duncan"] },  // English
      { answer: "Angela Evans",              tier: "too_clever", also: ["Evans"] },  // Acting Vice-Principal
      { answer: "Hala Fam",                  tier: "plankton", also: ["Fam"] },  // Math
      { answer: "Beverly Farahani",          tier: "plankton", also: ["Farahani"] },  // Math
      { answer: "Tamiko Ferguson",           tier: "schooler", also: ["Ferguson"] },  // Head of Student Support & Special Program
      { answer: "Rachel Forbes",             tier: "schooler", also: ["Forbes"] },  // Art
      { answer: "Beth Ford",                 tier: "plankton", also: ["Ford"] },  // English
      { answer: "Kevin Fraser",              tier: "plankton", also: ["Fraser"] },  // Drama, English
      { answer: "Kurt Funkenhauser",         tier: "deep_cut", also: ["Funkenhauser"] },  // STC
      { answer: "Wes Garrod",                tier: "rare", also: ["Wesley Garrod", "Garrod"] },  // Co-op/Guidance
      { answer: "Emilie Gauthier-Jolliffe",  tier: "schooler", also: ["Gauthier-Jolliffe", "Gauthier"] },  // Lead Student Success Teacher
      { answer: "Tania Gillespie",           tier: "rare", also: ["Gillespie"] },  // Reception
      { answer: "Jillian Glatt",             tier: "schooler", also: ["Glatt"] },  // Art
      { answer: "Katherine Graham-Burra",    tier: "plankton", also: ["Graham-Burra", "Graham"] },  // French, Social Sciences
      { answer: "Jessica Grennan",           tier: "plankton", also: ["Grennan"] },  // English/Science
      { answer: "Julia Hale",                tier: "schooler", also: ["Hale"] },  // Spanish, LPS
      { answer: "Chris Hall",                tier: "deep_cut", also: ["Christopher Hall", "Hall"] },  // STC
      { answer: "Emma Jane Hamilton",        tier: "deep_cut", also: ["Emma Hamilton"] },  // ACW
      { answer: "Meg Hamilton",              tier: "deep_cut", also: ["Megan Hamilton"] },  // STC
      { answer: "David Hannah",              tier: "schooler", also: ["Hannah"] },  // Head of English
      { answer: "Cole Harrison-Priddle",     tier: "schooler", also: ["Harrison-Priddle", "Harrison"] },  // Business
      { answer: "Elisabeth Hiscock",         tier: "plankton", also: ["Elizabeth Hiscock", "Hiscock"] },  // English
      { answer: "Jenny Ho",                  tier: "plankton", also: ["Ho"] },  // English
      { answer: "Stephanie Howie",           tier: "schooler", also: ["Howie"] },  // Head of Social Sciences
      { answer: "Helena Huskilson",          tier: "rare", also: ["Huskilson"] },  // Guidance / LPS
      { answer: "Karen Irvine",              tier: "rare", also: ["Irvine"] },  // Library
      { answer: "Kim James",                 tier: "plankton", also: ["James"] },  // Physical Education
      { answer: "Meaghan Kirby",             tier: "plankton", also: ["Kirby"] },  // Social Sciences, French
      { answer: "Grace Knight",              tier: "schooler", also: ["Knight"] },  // Culinary Arts
      { answer: "Megan Koob",                tier: "plankton", also: ["Koob"] },  // French
      { answer: "Robert Laird",              tier: "plankton", also: ["Rob Laird", "Laird"] },  // Math
      { answer: "Laura Li",                  tier: "schooler", also: ["Li"] },  // Languages/Social Science
      { answer: "David Loken",               tier: "plankton", also: ["Loken"] },  // Science
      { answer: "Amanda MacDonald",          tier: "deep_cut", also: ["MacDonald"] },  // Student Services Clerk
      { answer: "Taylor Macpherson",         tier: "plankton" },  // English
      { answer: "Tracy MacVicar",            tier: "rare", also: ["MacVicar"] },  // Office Manager
      { answer: "Haley Marando",             tier: "deep_cut", also: ["Marando"] },
      { answer: "Lynne Mason",               tier: "deep_cut", also: ["Mason"] },  // Budget
      { answer: "Michelle McLachlin",        tier: "rare", also: ["McLachlin"] },  // IB Coordinator, Co-op
      { answer: "Deidre MacPherson",         tier: "schooler" },  // Geography
      { answer: "Matt McLeod",               tier: "rare", also: ["Matthew McLeod", "McLeod"] },  // Tech Head & Guidance
      { answer: "Rachel Minor",              tier: "plankton", also: ["Minor"] },  // Science/Math
      { answer: "Sarah Mobach",              tier: "plankton", also: ["Mobach"] },  // Chemistry/Science/Math
      { answer: "Ruth Moore",                tier: "rare", also: ["Moore"] },  // Attendance
      { answer: "Chris Morrow",              tier: "too_clever", also: ["Christopher Morrow", "Morrow"] },  // Vice-Principal
      { answer: "Kyla Munro",                tier: "schooler", also: ["Munro"] },  // Art
      { answer: "Ryan Poling",               tier: "one_in_a_krillion", also: ["Poling"] },  // Head of Mathematics
      { answer: "Melissa Randle",            tier: "schooler", also: ["Randle"] },  // Head of Science
      { answer: "Amanda Rodriguez",          tier: "plankton", also: ["Rodriguez"] },  // French, Phys. Ed.
      { answer: "Amy Rose",                  tier: "schooler" },  // Head of Student Services
      { answer: "Fraser Rose",               tier: "deep_cut" },  // Radio
      { answer: "Dylan Rowden",              tier: "schooler", also: ["Rowden"] },  // History
      { answer: "Sarah Runciman",            tier: "plankton", also: ["Runciman"] },  // English
      { answer: "Morgann Rymal",             tier: "plankton", also: ["Rymal"] },  // English, Art
      { answer: "Griffin Sawchuk",           tier: "plankton", also: ["Sawchuk"] },  // Math/Science/Phys. Ed
      { answer: "Darren Seymour",            tier: "too_clever", also: ["Seymour"] },  // Principal
      { answer: "Cal Steele",                tier: "deep_cut", also: ["Steele"] },  // Summit
      { answer: "Gregory Thome",             tier: "schooler", also: ["Greg Thome", "Thome"] },  // History, Law
      { answer: "Holly Thompson",            tier: "schooler", also: ["Thompson"] },  // Tech
      { answer: "Kim Thorne",                tier: "plankton", also: ["Thorne"] },  // English (on leave)
      { answer: "Janice Tremblay",           tier: "schooler", also: ["Tremblay"] },  // Social Science
      { answer: "Justin Veri",               tier: "schooler", also: ["Veri"] },  // Social Science
      { answer: "Josh Vivian",               tier: "plankton", also: ["Joshua Vivian", "Vivian"] },  // English
      { answer: "Adam Watson",               tier: "plankton" },  // English
      { answer: "Thomas Watson",             tier: "plankton" },  // Math/Science
      { answer: "Brandon Watt",              tier: "plankton", also: ["Watt"] },  // Physical Education, Science
      { answer: "Julie Way",                 tier: "plankton", also: ["Way"] },  // Science
      { answer: "Javen Wilson",              tier: "schooler", also: ["Wilson"] },  // Tech
      { answer: "Eric Witherspoon",          tier: "plankton", also: ["Witherspoon"] },  // Math/Science
      { answer: "Alina Yusufzai",            tier: "plankton", also: ["Yusufzai"] },  // English, History
    ],
  },
  {
    prompt: "Name a KSS class",
    // Compulsory courses are Plankton, cooking classes Too Clever, IB Standard Level Rare and
    // Higher Level Deep Cut (IB Film HL is One in a Krillion). Other courses are a first guess.
    // Course codes count too, with or without the last digit (ENG4U0 or ENG4U).
    answers: [
      { answer: "English", tier: "plankton", also: ["Eng", "ENG2L0", "ENG2L", "ENG2P0", "ENG2P", "ENG2D0", "ENG2D", "ENG2DE", "ENG4E0", "ENG4E", "ENG4C0", "ENG4C", "ENG4U0", "ENG4U"] },  // compulsory
      { answer: "Math", tier: "plankton", also: ["Maths", "Mathematics", "Mathematiques", "MAT2L0", "MAT2L", "MFM2P0", "MFM2P", "MPM2D0", "MPM2D", "MPM2D3", "MPM2DE"] },  // compulsory
      { answer: "Science", tier: "plankton", also: ["Sci", "SNC2L0", "SNC2L", "SNC2P0", "SNC2P", "SNC2D0", "SNC2D", "SNC2DE", "SNC4E0", "SNC4E"] },  // compulsory
      { answer: "French", tier: "plankton", also: ["Core French", "Francais", "FSF2D0", "FSF2D", "FSF2P0", "FSF2P", "FSF3U0", "FSF3U", "FSF4U0", "FSF4U"] },  // compulsory
      { answer: "History", tier: "plankton", also: ["Canadian History", "Histoire", "CHC2D0", "CHC2D", "CHC2D3", "CHC2P0", "CHC2P"] },  // compulsory
      { answer: "Geography", tier: "plankton", also: ["Geo", "Canadian Geography"] },  // compulsory, Grade 9
      { answer: "Civics", tier: "plankton", also: ["Civics and Citizenship", "Citoyennete", "CHV2O0", "CHV2O", "CHV200", "CHV2O3", "CHV203"] },  // compulsory
      { answer: "Careers", tier: "plankton", also: ["Career Studies", "Choix de carrieres", "GLC2O0", "GLC2O", "GLC200", "GLC2O3", "GLC203"] },  // compulsory
      { answer: "Phys Ed", tier: "plankton", also: ["Physical Education", "PE", "Gym", "Healthy Active Living", "Health and Physical Education", "Health", "Education Physique", "PPL2O0", "PPL2O", "PPL200", "PPL2O3", "PPL203", "PPL3O0", "PPL3O", "PPL300", "PPL3O3", "PPL303", "PPL4O0", "PPL4O", "PPL400", "PPL4O3", "PPL403"] },  // compulsory
      { answer: "Food & Nutrition", tier: "too_clever", also: ["Foods", "Nutrition", "Food", "HFC3M0", "HFC3M", "HFA4C0", "HFA4C", "HFA4U0", "HFA4U"] },  // cooking
      { answer: "Hospitality & Tourism", tier: "too_clever", also: ["Hospitality", "Cooking", "Culinary", "Culinary Arts", "Chef", "TFJ2O0", "TFJ2O", "TFJ200", "TFJ3C0", "TFJ3C", "TFJ4C0", "TFJ4C"] },  // cooking
      { answer: "Cafeteria", tier: "too_clever", also: ["Caf", "Cafe", "DCO3OA", "DCO30A", "DCO3OC", "DCO30C"] },  // cooking
      { answer: "IB English SL", tier: "rare", also: ["English SL", "IB English Standard Level", "SL English", "IB SL English", "IB English A SL", "English A SL", "IB English A Standard Level", "SL English A", "IB SL English A"] },  // IB
      { answer: "IB English HL", tier: "deep_cut", also: ["English HL", "IB English Higher Level", "HL English", "IB HL English", "IB English A HL", "English A HL", "IB English A Higher Level", "HL English A", "IB HL English A"] },  // IB
      { answer: "IB French SL", tier: "rare", also: ["French SL", "IB French Standard Level", "SL French", "IB SL French"] },  // IB
      { answer: "IB French HL", tier: "deep_cut", also: ["French HL", "IB French Higher Level", "HL French", "IB HL French"] },  // IB
      { answer: "IB Spanish Ab Initio SL", tier: "rare", also: ["IB Spanish", "Ab Initio", "Spanish Ab Initio", "IB Spanish Ab Initio", "Spanish Ab Initio SL", "IB Spanish Ab Initio Standard Level", "SL Spanish Ab Initio", "IB SL Spanish Ab Initio", "IB Spanish SL", "Spanish SL", "IB Spanish Standard Level", "SL Spanish", "IB SL Spanish", "IB Ab Initio SL", "Ab Initio SL", "IB Ab Initio Standard Level", "SL Ab Initio", "IB SL Ab Initio"] },  // IB
      { answer: "IB Business & Management SL", tier: "rare", also: ["Business & Management SL", "IB Business & Management Standard Level", "SL Business & Management", "IB SL Business & Management", "IB Business SL", "Business SL", "IB Business Standard Level", "SL Business", "IB SL Business", "IB Business Management SL", "Business Management SL", "IB Business Management Standard Level", "SL Business Management", "IB SL Business Management"] },  // IB
      { answer: "IB Business & Management HL", tier: "deep_cut", also: ["Business & Management HL", "IB Business & Management Higher Level", "HL Business & Management", "IB HL Business & Management", "IB Business HL", "Business HL", "IB Business Higher Level", "HL Business", "IB HL Business", "IB Business Management HL", "Business Management HL", "IB Business Management Higher Level", "HL Business Management", "IB HL Business Management"] },  // IB
      { answer: "IB Psychology SL", tier: "rare", also: ["Psychology SL", "IB Psychology Standard Level", "SL Psychology", "IB SL Psychology", "IB Psych SL", "Psych SL", "IB Psych Standard Level", "SL Psych", "IB SL Psych"] },  // IB
      { answer: "IB Psychology HL", tier: "deep_cut", also: ["Psychology HL", "IB Psychology Higher Level", "HL Psychology", "IB HL Psychology", "IB Psych HL", "Psych HL", "IB Psych Higher Level", "HL Psych", "IB HL Psych"] },  // IB
      { answer: "IB Global Politics SL", tier: "rare", also: ["Global Politics SL", "IB Global Politics Standard Level", "SL Global Politics", "IB SL Global Politics", "IB Politics SL", "Politics SL", "IB Politics Standard Level", "SL Politics", "IB SL Politics"] },  // IB
      { answer: "IB Global Politics HL", tier: "deep_cut", also: ["Global Politics HL", "IB Global Politics Higher Level", "HL Global Politics", "IB HL Global Politics", "IB Politics HL", "Politics HL", "IB Politics Higher Level", "HL Politics", "IB HL Politics"] },  // IB
      { answer: "IB Biology SL", tier: "rare", also: ["Biology SL", "IB Biology Standard Level", "SL Biology", "IB SL Biology", "IB Bio SL", "Bio SL", "IB Bio Standard Level", "SL Bio", "IB SL Bio"] },  // IB
      { answer: "IB Biology HL", tier: "deep_cut", also: ["Biology HL", "IB Biology Higher Level", "HL Biology", "IB HL Biology", "IB Bio HL", "Bio HL", "IB Bio Higher Level", "HL Bio", "IB HL Bio"] },  // IB
      { answer: "IB Physics SL", tier: "rare", also: ["Physics SL", "IB Physics Standard Level", "SL Physics", "IB SL Physics"] },  // IB
      { answer: "IB Physics HL", tier: "deep_cut", also: ["Physics HL", "IB Physics Higher Level", "HL Physics", "IB HL Physics"] },  // IB
      { answer: "IB Chemistry SL", tier: "rare", also: ["Chemistry SL", "IB Chemistry Standard Level", "SL Chemistry", "IB SL Chemistry", "IB Chem SL", "Chem SL", "IB Chem Standard Level", "SL Chem", "IB SL Chem"] },  // IB
      { answer: "IB Chemistry HL", tier: "deep_cut", also: ["Chemistry HL", "IB Chemistry Higher Level", "HL Chemistry", "IB HL Chemistry", "IB Chem HL", "Chem HL", "IB Chem Higher Level", "HL Chem", "IB HL Chem"] },  // IB
      { answer: "IB Math Analysis & Approaches SL", tier: "rare", also: ["Math Analysis & Approaches SL", "IB Math Analysis & Approaches Standard Level", "SL Math Analysis & Approaches", "IB SL Math Analysis & Approaches", "IB Math AA SL", "Math AA SL", "IB Math AA Standard Level", "SL Math AA", "IB SL Math AA", "IB Mathematics Analysis and Approaches SL", "Mathematics Analysis and Approaches SL", "IB Mathematics Analysis and Approaches Standard Level", "SL Mathematics Analysis and Approaches", "IB SL Mathematics Analysis and Approaches", "IB AA SL", "AA SL", "IB AA Standard Level", "SL AA", "IB SL AA"] },  // IB
      { answer: "IB Math Analysis & Approaches HL", tier: "deep_cut", also: ["Math Analysis & Approaches HL", "IB Math Analysis & Approaches Higher Level", "HL Math Analysis & Approaches", "IB HL Math Analysis & Approaches", "IB Math AA HL", "Math AA HL", "IB Math AA Higher Level", "HL Math AA", "IB HL Math AA", "IB Mathematics Analysis and Approaches HL", "Mathematics Analysis and Approaches HL", "IB Mathematics Analysis and Approaches Higher Level", "HL Mathematics Analysis and Approaches", "IB HL Mathematics Analysis and Approaches", "IB AA HL", "AA HL", "IB AA Higher Level", "HL AA", "IB HL AA"] },  // IB
      { answer: "IB Math Applications & Interpretations SL", tier: "rare", also: ["IB Math AI", "Math AI", "IB Math Applications & Interpretations", "Math Applications & Interpretations SL", "IB Math Applications & Interpretations Standard Level", "SL Math Applications & Interpretations", "IB SL Math Applications & Interpretations", "IB Math AI SL", "Math AI SL", "IB Math AI Standard Level", "SL Math AI", "IB SL Math AI", "IB Mathematics Applications and Interpretations SL", "Mathematics Applications and Interpretations SL", "IB Mathematics Applications and Interpretations Standard Level", "SL Mathematics Applications and Interpretations", "IB SL Mathematics Applications and Interpretations", "IB AI SL", "AI SL", "IB AI Standard Level", "SL AI", "IB SL AI"] },  // IB
      { answer: "IB Film SL", tier: "rare", also: ["Film SL", "IB Film Standard Level", "SL Film", "IB SL Film"] },  // IB
      { answer: "IB Film HL", tier: "one_in_a_krillion", also: ["Film HL", "IB Film Higher Level", "HL Film", "IB HL Film"] },  // IB
      { answer: "IB Music SL", tier: "rare", also: ["Music SL", "IB Music Standard Level", "SL Music", "IB SL Music"] },  // IB
      { answer: "IB Music HL", tier: "deep_cut", also: ["Music HL", "IB Music Higher Level", "HL Music", "IB HL Music"] },  // IB
      { answer: "Biology", tier: "schooler", also: ["Bio", "SBI3C0", "SBI3C", "SBI3U0", "SBI3U", "SBI4U0", "SBI4U"] },
      { answer: "Chemistry", tier: "schooler", also: ["Chem", "SCH3U0", "SCH3U", "SCH4U0", "SCH4U"] },
      { answer: "Physics", tier: "schooler", also: ["SPH3U0", "SPH3U", "SPH4U0", "SPH4U"] },
      { answer: "Functions", tier: "schooler", also: ["Functions and Applications", "Grade 11 Functions", "MCR3U0", "MCR3U", "MCF3M0", "MCF3M"] },
      { answer: "Advanced Functions", tier: "schooler", also: ["Adv Functions", "MHF4U0", "MHF4U"] },
      { answer: "Calculus & Vectors", tier: "schooler", also: ["Calculus", "Calc", "Vectors", "MCV4U0", "MCV4U"] },
      { answer: "Data Management", tier: "schooler", also: ["Data", "MDM4U0", "MDM4U"] },
      { answer: "Drama", tier: "schooler", also: ["Theatre", "Theater", "Acting", "ADA2O0", "ADA2O", "ADA200", "ADA3M0", "ADA3M", "ADA4M0", "ADA4M"] },
      { answer: "Visual Art", tier: "schooler", also: ["Art", "Visual Arts", "Arts Visuels", "AVI2O0", "AVI2O", "AVI200", "AVI2O3", "AVI203", "AVI3M0", "AVI3M", "AVI4M0", "AVI4M"] },
      { answer: "Music", tier: "schooler", also: ["Band", "Instrumental Music", "Beginner Music", "Experienced Music", "AMI2O0", "AMI2O", "AMI200", "AMI2O1", "AMI201", "AMI3M0", "AMI3M", "AMI4M0", "AMI4M"] },
      { answer: "Guitar", tier: "schooler", also: ["Beginner Guitar", "Experienced Guitar", "AMG2O0", "AMG2O", "AMG200", "AMG3O0", "AMG3O", "AMG300", "AMG3M0", "AMG3M", "AMG4M0", "AMG4M"] },
      { answer: "Photography", tier: "schooler", also: ["Photo", "AWQ3M0", "AWQ3M", "AWQ4M0", "AWQ4M"] },
      { answer: "Film Studies", tier: "schooler", also: ["Film", "AWR3M0", "AWR3M", "AWR4M0", "AWR4M"] },
      { answer: "Accounting", tier: "schooler", also: ["BAF3M0", "BAF3M", "BAT4M0", "BAT4M"] },
      { answer: "Computer Science", tier: "schooler", also: ["Comp Sci", "CompSci", "Computers", "Coding", "Programming", "CS", "ICS3C0", "ICS3C", "ICS3U0", "ICS3U", "ICS4C0", "ICS4C", "ICS4U0", "ICS4U"] },
      { answer: "Law", tier: "schooler", also: ["CLU3M0", "CLU3M"] },
      { answer: "Anthropology, Psychology & Sociology", tier: "schooler", also: ["Anthro", "Psych", "Psychology", "Sociology", "Anthropology", "Social Science", "Anthro Psych Soc", "HSP3C0", "HSP3C", "HSP3U0", "HSP3U"] },
      { answer: "World Issues", tier: "schooler", also: ["CGW4C0", "CGW4C", "CGW4U0", "CGW4U"] },
      { answer: "Kinesiology", tier: "schooler", also: ["Kin", "PSK4U0", "PSK4U"] },
      { answer: "Co-op", tier: "schooler", also: ["Coop", "Cooperative Education", "Co-operative Education", "COOP1", "COOP2", "COOP02", "COOP0"] },
      { answer: "Construction", tier: "schooler", also: ["Construction Technology", "Construction Engineering", "Construction Tech", "TCJ2O0", "TCJ2O", "TCJ200", "TCJ3C0", "TCJ3C", "TCJ4C0", "TCJ4C"] },
      { answer: "Transportation Technology", tier: "schooler", also: ["Transportation", "Transportation Tech", "Auto", "Autoshop", "Auto Shop", "Automotive", "TTJ2O0", "TTJ2O", "TTJ200", "TTJ3C0", "TTJ3C", "TTJ4C0", "TTJ4C"] },
      { answer: "Communications Technology", tier: "schooler", also: ["Communications Tech", "Comm Tech", "Communications", "TGJ2O0", "TGJ2O", "TGJ200", "TGJ3M0", "TGJ3M", "TGJ4M0", "TGJ4M"] },
      { answer: "Power Fit", tier: "schooler", also: ["Powerfit", "PAF2O0", "PAF2O", "PAF200", "PAF2O3", "PAF203", "PAF3O0", "PAF3O", "PAF300", "PAF3O3", "PAF303", "PAF4O0", "PAF4O", "PAF400", "PAF4O3", "PAF403"] },
      { answer: "Spanish", tier: "schooler", also: ["Level 1 Spanish", "Level 2 Spanish", "Level 3 Spanish", "Espanol", "LWSBD0", "LWSBD", "LWSCU0", "LWSCU", "LWSDU0", "LWSDU"] },
      { answer: "Live Fit", tier: "rare", also: ["Livefit", "PAI2O0", "PAI2O", "PAI200", "PAI3O0", "PAI3O", "PAI300", "PAI4O0", "PAI4O", "PAI400"] },
      { answer: "Peer Tutoring", tier: "rare", also: ["Peer Tutor", "Tutoring", "GPP3O0", "GPP3O", "GPP300", "GPP3O3", "GPP303"] },
      { answer: "Extended French", tier: "rare", also: ["FEF2D4", "FEF2D", "FEF3U4", "FEF3U", "FEF4U4", "FEF4U"] },
      { answer: "French Immersion", tier: "rare", also: ["Immersion", "FIF2D3", "FIF2D", "FIF3U3", "FIF3U"] },
      { answer: "Media Studies", tier: "rare", also: ["Media", "EMS3O0", "EMS3O", "EMS300"] },
      { answer: "Writer's Craft", tier: "rare", also: ["Writers Craft", "Writing", "EWC4C0", "EWC4C", "EWC4U0", "EWC4U"] },
      { answer: "English Indigenous Voices", tier: "rare", also: ["Indigenous Voices", "Indigenous English", "NBE3E0", "NBE3E", "NBE3C0", "NBE3C", "NBE3U0", "NBE3U"] },
      { answer: "Musical Theatre", tier: "rare", also: ["Musical Theater", "Musicals", "AMT3M0", "AMT3M", "AMT4M0", "AMT4M"] },
      { answer: "Vocal Music", tier: "rare", also: ["Vocals", "Choir", "Singing", "Vocal", "AMV2O0", "AMV2O", "AMV200", "AMV3M0", "AMV3M", "AMV4M0", "AMV4M"] },
      { answer: "Manufacturing Technology", tier: "rare", also: ["Manufacturing", "Manufacturing Tech", "Machine Shop", "TMJ2O0", "TMJ2O", "TMJ200", "TMJ3M0", "TMJ3M", "TMJ4M0", "TMJ4M"] },
      { answer: "Custom Woodworking", tier: "rare", also: ["Woodworking", "Wood Shop", "Woodshop", "TWJ3E0", "TWJ3E", "TWJ4E0", "TWJ4E"] },
      { answer: "Health Science", tier: "rare", also: ["SNC4M0", "SNC4M"] },
      { answer: "Philosophy", tier: "rare", also: ["HZT4U0", "HZT4U"] },
      { answer: "Launching & Leading a Business", tier: "rare", also: ["Business", "Intro to Business", "BEP2O0", "BEP2O", "BEP200"] },
      { answer: "Digital Technology & Innovation", tier: "rare", also: ["Digital Tech", "Digital Technology", "Digital Tech and Innovation", "ICD2O0", "ICD2O", "ICD200"] },
      { answer: "College Mathematics", tier: "rare", also: ["College Math", "MAP4C0", "MAP4C"] },
      { answer: "Math for College Technology", tier: "rare", also: ["MCT4C0", "MCT4C"] },
      { answer: "Repertoire", tier: "deep_cut", also: ["AMR3M0", "AMR3M", "AMR4M0", "AMR4M"] },
      { answer: "Visual Art Portfolio Building", tier: "deep_cut", also: ["Art Portfolio", "Portfolio", "AWT4M0", "AWT4M"] },
      { answer: "Radio Broadcast", tier: "deep_cut", also: ["Radio", "Radio Broadcast Media Skills", "EPS3O0", "EPS3O", "EPS300", "BTX4E0", "BTX4E"] },
      { answer: "Human Relationships", tier: "deep_cut", also: ["HHD3O0", "HHD3O", "HHD300"] },
      { answer: "World History", tier: "deep_cut", also: ["World History to the 15th Century", "World History Since the 15th Century", "CHW3M0", "CHW3M", "CHY4U0", "CHY4U"] },
      { answer: "Canadian & International Politics", tier: "deep_cut", also: ["Canadian Politics", "CPW4U0", "CPW4U"] },
      { answer: "Personal Life Management", tier: "deep_cut", also: ["HIP4O0", "HIP4O", "HIP400"] },
      { answer: "Human Growth & Development", tier: "deep_cut", also: ["HHG4M0", "HHG4M"] },
      { answer: "Equity & Social Justice", tier: "deep_cut", also: ["Social Justice", "HSE4M0", "HSE4M"] },
      { answer: "Advanced Leadership", tier: "deep_cut", also: ["Leadership", "IDP4U0", "IDP4U"] },
      { answer: "Adaptive Phys Ed", tier: "deep_cut", also: ["Adaptive Physical Education", "Adaptive Phys Ed Leadership", "School to Community", "PAL2O0", "PAL2O", "PAL200", "PLF4M0", "PLF4M"] },
      { answer: "Sports Media & Event Management", tier: "deep_cut", also: ["Sports Media", "Event Management", "IDP3O0", "IDP3O", "IDP300", "IDC4U0", "IDC4U"] },
      { answer: "UWITTS Transportation Technology", tier: "deep_cut", also: ["UWITTS", "TTJ3CF"] },
      { answer: "Ontario Literacy Course", tier: "deep_cut", also: ["OSSLC", "Literacy Course", "Literacy", "Ontario Secondary School Literacy Course", "OLC4O0", "OLC4O", "OLC400"] },
      { answer: "Math for Work & Everyday Life", tier: "deep_cut", also: ["Workplace Math", "MEL3E0", "MEL3E", "MEL4E0", "MEL4E"] },
      { answer: "Foundations for College Math", tier: "deep_cut", also: ["College Prep Math", "Foundations for College Mathematics", "MBF3C0", "MBF3C"] },
      { answer: "Dual Credit", tier: "deep_cut", also: ["Dual Credit at SLC", "SLC Dual Credit", "DUALP"] },
      { answer: "E-Learning", tier: "deep_cut", also: ["eLearning", "Online Course", "Online School", "VLDSB0", "VLDSB", "VELRNC"] },
    ],
  },
  {
    prompt: "Name a winter activity",
    answers: [
      // Plankton
      { answer: "Skating", tier: "plankton", also: ["Ice skating", "Skate", "Figure skating", "Going skating"] },
      { answer: "Skiing", tier: "plankton", also: ["Ski", "Downhill skiing", "Alpine skiing", "Going skiing"] },
      { answer: "Snowball fight", tier: "plankton", also: ["Snowball fights", "Snowballs", "Throwing snowballs"] },
      { answer: "Building a snowman", tier: "plankton", also: ["Snowman", "Snowmen", "Making a snowman", "Build a snowman"] },
      { answer: "Sledding", tier: "plankton", also: ["Sled", "Sledging", "Tobogganing", "Toboggan", "Sliding", "Tobogan"] },
      // Too Clever
      { answer: "Shovelling snow", tier: "too_clever", also: ["Shoveling", "Shovelling", "Shoveling snow", "Shovel", "Snow shovelling"] },
      { answer: "Hot chocolate", tier: "too_clever", also: ["Drinking hot chocolate", "Hot cocoa", "Cocoa"] },
      { answer: "Staying inside", tier: "too_clever", also: ["Staying in", "Sleeping", "Hibernating", "Netflix", "Watching movies"] },
      // Schooler
      { answer: "Snowboarding", tier: "schooler", also: ["Snowboard", "Boarding"] },
      { answer: "Hockey", tier: "schooler", also: ["Ice hockey", "Pond hockey", "Shinny"] },
      { answer: "Snow angels", tier: "schooler", also: ["Snow angel", "Making snow angels"] },
      { answer: "Building a snow fort", tier: "schooler", also: ["Snow fort", "Fort", "Igloo", "Building an igloo", "Snow castle"] },
      { answer: "Cross-country skiing", tier: "schooler", also: ["Cross country skiing", "Cross-country ski", "Nordic skiing", "XC skiing"] },
      { answer: "Baking cookies", tier: "schooler", also: ["Baking", "Cookies", "Gingerbread", "Gingerbread house", "Making a gingerbread house"] },
      // Rare
      { answer: "Snowshoeing", tier: "rare", also: ["Snowshoe", "Snowshoes"] },
      { answer: "Ice fishing", tier: "rare" },
      { answer: "Snowmobiling", tier: "rare", also: ["Snowmobile", "Ski-doo", "Skidoo", "Sledding on a snowmobile"] },
      { answer: "Curling", tier: "rare" },
      { answer: "Catching snowflakes", tier: "rare", also: ["Catching snowflakes on your tongue", "Snowflakes"] },
      { answer: "Making snow ice cream", tier: "rare", also: ["Snow ice cream", "Maple taffy", "Sugar on snow", "Tire sur la neige"] },
      { answer: "Knitting", tier: "rare", also: ["Crocheting"] },
      { answer: "Tubing", tier: "rare", also: ["Snow tubing"] },
      // Deep Cut
      { answer: "Polar bear dip", tier: "deep_cut", also: ["Polar bear swim", "Polar plunge", "Polar bear plunge"] },
      { answer: "Dog sledding", tier: "deep_cut", also: ["Dogsledding", "Mushing", "Dog sled"] },
      { answer: "Ice sculpting", tier: "deep_cut", also: ["Ice sculptures", "Snow sculpting", "Snow sculptures"] },
      { answer: "Winter camping", tier: "deep_cut", also: ["Camping"] },
      { answer: "Skating on the Rideau Canal", tier: "deep_cut", also: ["Rideau Canal", "Skating on the canal", "Canal skating"] },
      { answer: "Biathlon", tier: "deep_cut" },
      { answer: "Ice climbing", tier: "deep_cut" },
      { answer: "Fat biking", tier: "deep_cut", also: ["Fat bike", "Winter biking", "Winter cycling"] },
      // One in a Krillion
      { answer: "Skating at Springer Market Square", tier: "one_in_a_krillion", also: ["Springer Market Square", "Market Square", "Market Square skating", "Skating downtown"] },
      { answer: "Kite skiing", tier: "one_in_a_krillion", also: ["Snowkiting", "Snow kiting", "Ice sailing", "Iceboating"] },
    ],
  },
  {
    prompt: "Name a KSS club",
    // From the 2026–27 KSS Club Directory. Student Council and General Support Council are
    // separate answers on purpose. "Band" alone fits several, so the player is asked for more.
    answers: [
      { answer: "Art Club", tier: "plankton", also: ["Art"] },
      { answer: "Yearbook", tier: "plankton", also: ["Yearbook Club", "Year Book"] },
      { answer: "Math Club", tier: "plankton", also: ["Math", "Maths Club", "Mathematics Club"] },
      { answer: "Book Club", tier: "plankton", also: ["Books", "Reading Club"] },
      { answer: "Concert Band", tier: "plankton", also: ["Senior Band"] },
      { answer: "Drama Club", tier: "plankton", also: ["Drama", "Theatre Club", "Theater Club"] },

      { answer: "Lunchtime Performances", tier: "too_clever", also: ["Lunch Performances", "Lunchtime Performance", "Lunch Time Performances"] },
      { answer: "Link Leaders", tier: "too_clever", also: ["Link Crew", "Link Leader", "Link"] },
      { answer: "Student Council", tier: "too_clever", also: ["SC", "Stu Co", "StuCo", "Student Government"] },
      { answer: "Open Gym", tier: "too_clever" },

      { answer: "Athletic Council", tier: "schooler", also: ["Athletics", "Athletics Council", "Sports Council", "Athletic"] },
      { answer: "Music Council", tier: "schooler" },
      { answer: "Pep Band", tier: "schooler" },
      { answer: "DECA", tier: "schooler", also: ["Distributive Education Clubs of America", "DECA Club"] },
      { answer: "KFit", tier: "schooler", also: ["K Fit", "K-Fit", "Fitness Club", "Fitness Centre", "Weight Room"] },
      { answer: "Affinity", tier: "schooler", also: ["Affinity Club"] },
      { answer: "Singing Club", tier: "schooler", also: ["Singing"] },
      { answer: "HOSA", tier: "schooler", also: ["Health Occupations Students of America", "HOSA Health", "HOSA Club"] },
      { answer: "Relay for Life Committee", tier: "schooler", also: ["Relay for Life", "Relay"] },
      { answer: "Jr. Band", tier: "schooler", also: ["Junior Band", "Jr Band"] },
      { answer: "Badminton Club", tier: "schooler", also: ["Badminton"] },
      { answer: "Jazz Band", tier: "schooler", also: ["Jazz"] },
      { answer: "GSA", tier: "schooler", also: ["Gay Straight Alliance", "Gender and Sexuality Alliance", "Gender Sexuality Alliance", "Queer Straight Alliance"] },

      { answer: "STEM Fellowship", tier: "rare", also: ["STEM", "STEM Club"] },
      { answer: "String Ensemble", tier: "rare", also: ["Strings", "String Orchestra", "Orchestra"] },
      { answer: "Vocal Ensemble", tier: "rare", also: ["Choir", "Vocals"] },
      { answer: "Percussion Ensemble", tier: "rare", also: ["Percussion", "Drum Club", "Drumline"] },
      { answer: "Fibre Arts Club", tier: "rare", also: ["Fibre Arts", "Fiber Arts", "Fiber Arts Club", "Knitting Club", "Knitting", "Crochet Club", "Sewing Club"] },
      { answer: "L2L Tutoring Club", tier: "rare", also: ["L2L", "L2L Tutoring", "Tutoring Club", "Tutoring", "Peer Tutoring"] },
      { answer: "Muslim Students' Association", tier: "rare", also: ["MSA", "Muslim Student Association", "Muslim Students Association", "Muslim Club"] },
      { answer: "Debate Club", tier: "rare", also: ["Debate", "Debating", "Debate Team", "Debate and Ethics Bowl"] },
      { answer: "Ping Pong", tier: "rare", also: ["Ping Pong Club", "Table Tennis", "Table Tennis Club"] },
      { answer: "Interact Club & Rotary", tier: "rare", also: ["Interact Club", "Interact", "Rotary", "Rotary Club", "Rotary Interact"] },
      { answer: "Animal Interest Club", tier: "rare", also: ["Animal Club", "Animals Club", "Animals"] },
      { answer: "EcoCircle", tier: "rare", also: ["Eco Circle", "Eco Club", "Environment Club", "Environmental Club", "Green Club"] },

      { answer: "Partners in Health @ KSS", tier: "deep_cut", also: ["Partners in Health", "PIH"] },
      { answer: "Leadership Conference Planning Team", tier: "deep_cut", also: ["Leadership Conference", "Leadership Conference Team", "Leadership Planning Team"] },
      { answer: "General Support Council", tier: "deep_cut", also: ["GSC"] },
      { answer: "Ethics Bowl", tier: "deep_cut", also: ["Ethics' Bowl", "Ethics Club", "Ethics"] },
      { answer: "Critical Theory Club", tier: "deep_cut", also: ["Critical Theory"] },

      { answer: "Chess Club", tier: "one_in_a_krillion", also: ["Chess"] },
    ],
  },
  {
    prompt: "Name a place at KSS",
    answers: [
      // Plankton
      { answer: "Cafeteria", tier: "plankton", also: ["Caf", "Cafe", "Lunchroom", "Lunch room"] },
      { answer: "Gym", tier: "plankton", also: ["Big gym", "Main gym", "Gymnasium"] },
      { answer: "Library", tier: "plankton" },
      { answer: "Washrooms", tier: "plankton", also: ["Washroom", "Bathroom", "Bathrooms", "Restroom", "Toilets"] },
      { answer: "Main office", tier: "plankton", also: ["Front office", "Office"] },
      // Too Clever
      { answer: "Parking lot", tier: "too_clever", also: ["Parking", "Student parking"] },
      { answer: "Hallway", tier: "too_clever", also: ["Hallways", "Hall", "Halls", "Lockers", "Locker", "Locker bay"] },
      { answer: "Front entrance", tier: "too_clever", also: ["Entrance", "Front doors", "Main entrance", "Front foyer"] },
      { answer: "Stairwells", tier: "too_clever", also: ["Stairwell", "Stairs", "Staircase"] },
      // Schooler
      { answer: "Football field", tier: "schooler", also: ["The field", "Field", "Sports field"] },
      { answer: "Track", tier: "schooler", also: ["Running track"] },
      { answer: "Science labs", tier: "schooler", also: ["Science lab", "Lab", "Labs", "Chem lab", "Bio lab"] },
      { answer: "Theatre", tier: "schooler", also: ["Theater", "Drama room", "Drama classroom", "Auditorium", "Stage"] },
      { answer: "Music room", tier: "schooler", also: ["Band room", "Music"] },
      { answer: "Art room", tier: "schooler", also: ["Art"] },
      { answer: "Guidance office", tier: "schooler", also: ["Guidance", "Student services"] },
      { answer: "Courtyard", tier: "schooler", also: ["Quad"] },
      { answer: "Atrium", tier: "schooler" },
      { answer: "Vanier Gym", tier: "schooler", also: ["Vanier", "Small gym"] },
      // Rare
      { answer: "Computer lab", tier: "rare", also: ["Computer room", "Comp lab"] },
      { answer: "Woodshop", tier: "rare", also: ["Wood shop", "Tech shop", "Tech wing"] },
      { answer: "Auto shop", tier: "rare", also: ["Auto", "Autoshop", "Tech shop", "Tech wing"] },
      { answer: "Culinary kitchen", tier: "rare", also: ["Kitchen", "Culinary room", "Cooking room", "Foods room"] },
      { answer: "Change rooms", tier: "rare", also: ["Change room", "Changeroom", "Locker room", "Locker rooms"] },
      { answer: "Weight room", tier: "rare", also: ["Weightroom", "Fitness room", "Gym weight room"] },
      { answer: "Elevator", tier: "rare" },
      { answer: "Science Hallway", tier: "rare", also: ["2nd floor hallway", "Second floor hallway", "Science hall"] },
      { answer: "Math/English Hallway", tier: "rare", also: ["Math hallway", "English hallway", "3rd floor hallway", "Third floor hallway", "Math English hallway"] },
      // Deep Cut
      { answer: "Staff room", tier: "deep_cut", also: ["Staffroom", "Teachers' lounge", "Teachers lounge", "Staff lounge"] },
      { answer: "Radio room", tier: "deep_cut", also: ["Radio station", "Radio studio", "Radio"] },
      { answer: "Student Success Room", tier: "deep_cut", also: ["Student success", "Student success centre", "Student success center"] },
      { answer: "Photography lab", tier: "deep_cut", also: ["Photography room", "Photo lab", "Media lab", "Darkroom", "Dark room"] },
      { answer: "Languages Hallway", tier: "deep_cut", also: ["Language hallway", "Languages hall"] },
      // One in a Krillion
      { answer: "Portables", tier: "one_in_a_krillion", also: ["Portable"] },
    ],
  },
  {
    prompt: "Name an event or holiday celebrated in the winter months",
    answers: [
      // Plankton
      { answer: "Christmas", tier: "plankton", also: ["Xmas", "Christmas Day", "Christmas Eve"] },
      { answer: "New Year's", tier: "plankton", also: ["New Years", "New Year", "New Year's Eve", "New Years Eve", "New Year's Day", "New Years Day", "NYE"] },
      { answer: "Hanukkah", tier: "plankton", also: ["Chanukah", "Hanukah", "Chanukkah"] },
      { answer: "Valentine's Day", tier: "plankton", also: ["Valentines Day", "Valentines", "Valentine's"] },
      // Too Clever
      { answer: "Winter break", tier: "too_clever", also: ["Christmas break", "Holiday break", "Winter holidays", "Holidays", "Break"] },
      { answer: "Snow day", tier: "too_clever", also: ["Snow days"] },
      { answer: "Exams", tier: "too_clever", also: ["Exam week", "Final exams", "Finals"] },
      // Schooler
      { answer: "Kwanzaa", tier: "schooler", also: ["Kwanza"] },
      { answer: "Boxing Day", tier: "schooler" },
      { answer: "Winter Solstice", tier: "schooler", also: ["Solstice", "Shortest day", "Yule", "Yuletide"] },
      { answer: "Lunar New Year", tier: "schooler", also: ["Chinese New Year", "Spring Festival", "Tet", "Seollal"] },
      { answer: "Groundhog Day", tier: "schooler", also: ["Groundhogs Day"] },
      { answer: "Super Bowl", tier: "schooler", also: ["Superbowl", "Super Bowl Sunday"] },
      { answer: "Winter Sendoff", tier: "schooler", also: ["KSS Winter Sendoff", "Sendoff", "Pep rally"] },
      { answer: "Family Day", tier: "schooler" },
      // Rare
      { answer: "Black History Month", tier: "rare" },
      { answer: "Winter concert", tier: "rare", also: ["Holiday concert", "Christmas concert"] },
      { answer: "Martin Luther King Jr. Day", tier: "rare", also: ["MLK Day", "Martin Luther King Day"] },
      { answer: "Winterlude", tier: "rare" },
      { answer: "Saint Nicholas Day", tier: "rare", also: ["St Nicholas Day", "St. Nicholas Day", "Nicholas Day"] },
      { answer: "Epiphany", tier: "rare", also: ["Three Kings Day", "Three Kings' Day", "Dia de Reyes", "Twelfth Night"] },
      { answer: "Mardi Gras", tier: "rare", also: ["Pancake Tuesday", "Shrove Tuesday", "Fat Tuesday", "Carnival"] },
      { answer: "Bell Let's Talk Day", tier: "rare", also: ["Bell Lets Talk", "Lets Talk Day"] },
      // Deep Cut
      { answer: "Orthodox Christmas", tier: "deep_cut", also: ["Ukrainian Christmas", "Russian Christmas", "Coptic Christmas"] },
      { answer: "Las Posadas", tier: "deep_cut", also: ["Posadas"] },
      { answer: "Saint Lucia Day", tier: "deep_cut", also: ["St Lucia Day", "St. Lucia Day", "Santa Lucia", "Lucia Day"] },
      { answer: "Krampusnacht", tier: "deep_cut", also: ["Krampus Night", "Krampus"] },
      { answer: "Festivus", tier: "deep_cut" },
      { answer: "Hogmanay", tier: "deep_cut" },
      { answer: "Omisoka", tier: "deep_cut", also: ["Shogatsu", "Japanese New Year"] },
      { answer: "Lohri", tier: "deep_cut" },
      { answer: "Makar Sankranti", tier: "deep_cut", also: ["Sankranti", "Pongal"] },
      { answer: "Burns Night", tier: "deep_cut", also: ["Robert Burns Day", "Burns Supper"] },
      { answer: "Candlemas", tier: "deep_cut" },
      { answer: "Pi Day", tier: "one_in_a_krillion" },
      // One in a Krillion
      { answer: "Bodhi Day", tier: "deep_cut" },
      { answer: "Saturnalia", tier: "deep_cut" },
      { answer: "Shab-e Yalda", tier: "deep_cut", also: ["Yalda", "Yalda Night", "Shab e Yalda"] },
      { answer: "Dongzhi", tier: "deep_cut", also: ["Dongzhi Festival", "Winter Solstice Festival"] },
    ],
  },
  {
    prompt: "Name a high school in Kingston, Ontario that has operated within the past 15 years",
    answers: [
      // Plankton
      { answer: "Frontenac Secondary School", tier: "plankton", also: ["Frontenac", "Frontenac SS", "FSS", "Frontenac High School"] },
      { answer: "Holy Cross", tier: "plankton", also: ["Holy Cross Catholic Secondary School", "Holy Cross Secondary School", "Holy Cross High School", "HCSS"] },
      { answer: "Regiopolis-Notre Dame", tier: "plankton", also: ["Regiopolis", "Regi", "Regiopolis Notre Dame", "Notre Dame", "RND", "Regiopolis-Notre Dame Catholic High School"] },
      { answer: "LCVI", tier: "plankton", also: ["Loyalist", "Loyalist Collegiate", "Loyalist Collegiate Vocational Institute", "Loyalist Collegiate and Vocational Institute", "LC"] },
      // Too Clever
      { answer: "Kingston Secondary School", tier: "too_clever", also: ["KSS", "Kingston Secondary", "Kingston SS"] },
      { answer: "Leahurst College", tier: "too_clever", also: ["Leahurst", "Leahurst College High School"] },
      // Schooler
      { answer: "Bayridge Secondary School", tier: "schooler", also: ["Bayridge", "Bayridge SS", "BSS"] },
      { answer: "La Salle Secondary School", tier: "schooler", also: ["La Salle", "LaSalle", "La Salle SS", "LaSalle Secondary School"] },
      { answer: "KCVI", tier: "schooler", also: ["KC", "Kingston Collegiate", "Kingston Collegiate Vocational Institute", "Kingston Collegiate and Vocational Institute"] },
      // Rare
      { answer: "Module Vanier", tier: "rare", also: ["Vanier", "Module Vanier School"] },
      { answer: "Sydenham High School", tier: "rare", also: ["Sydenham", "Sydenham HS", "SHS"] },
      { answer: "Ernestown Secondary School", tier: "rare", also: ["Ernestown", "Ernestown SS", "ESS"] },
      { answer: "Napanee District Secondary School", tier: "rare", also: ["Napanee", "NDSS", "Napanee District", "Napanee Secondary School"] },
      // Deep Cut
      { answer: "Marie-Rivier", tier: "deep_cut", also: ["Sainte-Marie-Rivier", "Marie Rivier", "Ecole secondaire catholique Marie-Rivier", "Ecole Marie-Rivier"] },
      { answer: "Mille-Îles", tier: "deep_cut", also: ["Mille-Iles", "Mille Iles", "Ecole secondaire publique Mille-Iles", "Ecole Mille-Iles", "Thousand Islands"] },
      { answer: "Gananoque Secondary School", tier: "deep_cut", also: ["Gananoque", "GSS", "Gan"] },
      { answer: "Granite Ridge", tier: "deep_cut", also: ["Granite Ridge Education Centre", "GREC", "Sharbot Lake"] },
      { answer: "Kingston Christian School", tier: "deep_cut", also: ["Kingston Christian", "KCS"] },
      // One in a Krillion
      { answer: "QECVI", tier: "one_in_a_krillion", also: ["QE", "Queen Elizabeth", "Queen Elizabeth Collegiate", "Queen Elizabeth Collegiate Vocational Institute", "Queen Elizabeth Collegiate and Vocational Institute", "QECVI High School"] },
    ],
  },
];
