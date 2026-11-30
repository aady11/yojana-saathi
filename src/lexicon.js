/**
 * Yojana Saathi — bilingual vocabulary.
 *
 * Everything here is sample data for a client-only demo. The same option
 * objects drive the tap cards, the voice matcher and the eligibility engine,
 * so labels can never drift apart.
 */

export const LANGUAGES = [
  { code: "hi", native: "हिन्दी", english: "Hindi", mark: "अ" },
  { code: "en", native: "English", english: "English", mark: "A" },
];

export const LANG_CODE = { hi: "hi-IN", en: "en-IN" };

export const PROFILE_ORDER = ["occupation", "age", "income", "gender", "category"];

export const OCCUPATIONS = [
  {
    id: "student",
    icon: "book",
    label: { en: "Student", hi: "छात्र / छात्रा" },
    keywords: {
      en: ["student", "studying", "school", "college", "university"],
      hi: ["छात्र", "छात्रा", "विद्यार्थी", "स्टूडेंट", "पढ़ता", "पढ़ती", "पढ़ाई"],
      roman: ["student", "chhatra", "vidyarthi", "padhta", "padhti", "padhai", "school", "college"],
    },
  },
  {
    id: "farmer",
    icon: "sprout",
    label: { en: "Farmer", hi: "किसान" },
    keywords: {
      en: ["farmer", "farming", "agriculture", "kisan"],
      hi: ["किसान", "खेती", "खेतीबाड़ी", "कृषक", "कृषि"],
      roman: ["farmer", "kisan", "kheti", "kheti badi", "krishak", "agriculture"],
    },
  },
  {
    id: "shopOwner",
    icon: "shop",
    label: { en: "Shop owner", hi: "दुकानदार" },
    keywords: {
      en: ["shop owner", "shopkeeper", "business", "shop", "dukan"],
      hi: ["दुकानदार", "व्यापारी", "दुकान का मालिक", "कारोबार", "दुकान"],
      roman: ["dukandar", "dukan", "vyapari", "shopkeeper", "shop owner", "business"],
    },
  },
  {
    id: "artisan",
    icon: "tools",
    label: { en: "Artisan", hi: "कारीगर" },
    keywords: {
      en: ["artisan", "craft", "craftsman", "carpenter", "potter", "weaver"],
      hi: ["कारीगर", "शिल्पकार", "बढ़ई", "कुम्हार", "बुनकर", "शिल्प"],
      roman: ["karigar", "shilpkar", "artisan", "badhai", "kumhar", "bunkar", "craft"],
    },
  },
  {
    id: "worker",
    icon: "helmet",
    label: { en: "Worker", hi: "मज़दूर / कर्मचारी" },
    keywords: {
      en: ["worker", "labour", "labor", "daily wage", "employee", "job"],
      hi: ["मज़दूर", "मजदूर", "श्रमिक", "कर्मचारी", "नौकरी", "वेतन"],
      roman: ["mazdoor", "majdoor", "shramik", "worker", "labour", "naukri", "job"],
    },
  },
];

export const AGE_GROUPS = [
  {
    id: "under18",
    min: 1,
    max: 17,
    icon: "child",
    label: { en: "Under 18", hi: "18 से कम" },
    keywords: {
      en: ["under 18", "below 18", "child", "minor", "teenager"],
      hi: ["18 से कम", "अठारह से कम", "बच्चा", "नाबालिग"],
      roman: ["18 se kam", "under 18", "nabalig", "bachcha"],
    },
  },
  {
    id: "18-24",
    min: 18,
    max: 24,
    icon: "user",
    label: { en: "18–24 years", hi: "18–24 वर्ष" },
    keywords: {
      en: ["18 to 24", "18-24", "young adult"],
      hi: ["18 से 24", "अठारह से चौबीस", "युवा"],
      roman: ["18 se 24", "18 to 24", "yuva"],
    },
  },
  {
    id: "25-39",
    min: 25,
    max: 39,
    icon: "user",
    label: { en: "25–39 years", hi: "25–39 वर्ष" },
    keywords: {
      en: ["25 to 39", "25-39"],
      hi: ["25 से 39", "पच्चीस से उनतालीस"],
      roman: ["25 se 39", "25 to 39"],
    },
  },
  {
    id: "40-59",
    min: 40,
    max: 59,
    icon: "user",
    label: { en: "40–59 years", hi: "40–59 वर्ष" },
    keywords: {
      en: ["40 to 59", "40-59", "middle aged"],
      hi: ["40 से 59", "चालीस से उनसठ"],
      roman: ["40 se 59", "40 to 59"],
    },
  },
  {
    id: "60-69",
    min: 60,
    max: 69,
    icon: "user",
    label: { en: "60–69 years", hi: "60–69 वर्ष" },
    keywords: {
      en: ["60 to 69", "60-69", "senior"],
      hi: ["60 से 69", "साठ से उनहत्तर", "वरिष्ठ"],
      roman: ["60 se 69", "60 to 69", "senior citizen"],
    },
  },
  {
    id: "70plus",
    min: 70,
    max: 99,
    icon: "user",
    label: { en: "70 years or more", hi: "70 वर्ष या अधिक" },
    keywords: {
      en: ["70 plus", "above 70", "over 70", "70+"],
      hi: ["70 से अधिक", "सत्तर से अधिक", "70+"],
      roman: ["70 se zyada", "above 70", "70 plus"],
    },
  },
];

/**
 * Income bands are ranges, not fake exact numbers. The eligibility engine uses
 * the range to decide between ELIGIBLE, CHECK (straddles a limit) and NOT.
 */
export const INCOME_BANDS = [
  {
    id: "under1",
    minLakh: 0,
    maxLakh: 1,
    above: false,
    icon: "rupee",
    label: { en: "Under ₹1 lakh", hi: "₹1 लाख से कम" },
    keywords: {
      en: ["under 1 lakh", "below 1 lakh", "less than 1 lakh"],
      hi: ["एक लाख से कम", "1 लाख से कम", "₹1 लाख से कम"],
      roman: ["1 lakh se kam", "ek lakh se kam", "under 1 lakh", "below 1 lakh"],
    },
  },
  {
    id: "1to2.5",
    minLakh: 1,
    maxLakh: 2.5,
    above: false,
    icon: "rupee",
    label: { en: "₹1–2.5 lakh", hi: "₹1–2.5 लाख" },
    keywords: {
      en: ["1 to 2.5 lakh", "between 1 and 2.5 lakh", "2 lakh"],
      hi: ["एक से ढाई लाख", "1 से 2.5 लाख", "दो लाख"],
      roman: ["1 se 2.5 lakh", "ek se dhai lakh", "do lakh", "2 lakh"],
    },
  },
  {
    id: "2.5to3.5",
    minLakh: 2.5,
    maxLakh: 3.5,
    above: false,
    icon: "rupee",
    label: { en: "₹2.5–3.5 lakh", hi: "₹2.5–3.5 लाख" },
    keywords: {
      en: ["2.5 to 3.5 lakh", "between 2.5 and 3.5 lakh", "3 lakh"],
      hi: ["ढाई से साढ़े तीन लाख", "2.5 से 3.5 लाख", "तीन लाख"],
      roman: ["2.5 se 3.5 lakh", "dhai se sadhe teen lakh", "teen lakh", "3 lakh"],
    },
  },
  {
    id: "above3.5",
    minLakh: 3.5,
    maxLakh: 99,
    above: true,
    icon: "rupee",
    label: { en: "Above ₹3.5 lakh", hi: "₹3.5 लाख से अधिक" },
    keywords: {
      en: ["above 3.5 lakh", "over 3.5 lakh", "more than 3.5 lakh", "4 lakh"],
      hi: ["साढ़े तीन लाख से अधिक", "3.5 लाख से अधिक", "चार लाख"],
      roman: ["3.5 lakh se zyada", "sadhe teen se zyada", "above 3.5 lakh", "4 lakh"],
    },
  },
];

export const GENDERS = [
  {
    id: "male",
    icon: "user",
    label: { en: "Male", hi: "पुरुष" },
    keywords: {
      en: ["male", "man", "boy"],
      hi: ["पुरुष", "आदमी", "लड़का"],
      roman: ["male", "mard", "aadmi", "ladka"],
    },
  },
  {
    id: "female",
    icon: "user",
    label: { en: "Female", hi: "महिला" },
    keywords: {
      en: ["female", "woman", "girl"],
      hi: ["महिला", "औरत", "लड़की", "स्त्री"],
      roman: ["female", "mahila", "aurat", "ladki", "stri"],
    },
  },
  {
    id: "transgender",
    icon: "user",
    label: { en: "Transgender", hi: "ट्रांसजेंडर" },
    keywords: {
      en: ["transgender", "trans", "non binary", "non-binary"],
      hi: ["ट्रांसजेंडर", "तृतीय लिंग", "किन्नर", "हिजड़ा"],
      roman: ["transgender", "trans", "kinnar", "hijra", "teesra ling"],
    },
  },
  {
    id: "prefer",
    icon: "eyeOff",
    label: { en: "Prefer not to say", hi: "नहीं बताना चाहते" },
    keywords: {
      en: ["prefer not to say", "prefer not", "rather not", "skip", "no answer"],
      hi: ["नहीं बताना", "नहीं कहना", "छोड़ें", "उत्तर नहीं"],
      roman: ["prefer not to say", "nahi batana", "skip", "chhod dein"],
    },
  },
];

export const CATEGORIES = [
  {
    id: "general",
    icon: "layers",
    label: { en: "General", hi: "सामान्य" },
    keywords: {
      en: ["general", "unreserved"],
      hi: ["सामान्य", "अनारक्षित"],
      roman: ["general", "unreserved", "sadharan"],
    },
  },
  {
    id: "obc",
    icon: "layers",
    label: { en: "OBC", hi: "ओबीसी" },
    keywords: {
      en: ["obc", "other backward", "backward class"],
      hi: ["ओबीसी", "पिछड़ा वर्ग", "अन्य पिछड़ा", "पिछड़ी जाति"],
      roman: ["obc", "pichhda varg", "other backward"],
    },
  },
  {
    id: "sc",
    icon: "layers",
    label: { en: "SC", hi: "एससी" },
    keywords: {
      en: ["sc", "scheduled caste", "dalit"],
      hi: ["एससी", "अनुसूचित जाति", "दलित"],
      roman: ["sc", "anusoochit jati", "scheduled caste", "dalit"],
    },
  },
  {
    id: "st",
    icon: "layers",
    label: { en: "ST", hi: "एसटी" },
    keywords: {
      en: ["st", "scheduled tribe", "adivasi"],
      hi: ["एसटी", "अनुसूचित जनजाति", "जनजाति", "आदिवासी"],
      roman: ["st", "anusoochit janjati", "scheduled tribe", "adivasi"],
    },
  },
];

export const OPTION_GROUPS = {
  occupation: OCCUPATIONS,
  age: AGE_GROUPS,
  income: INCOME_BANDS,
  gender: GENDERS,
  category: CATEGORIES,
};

/** Example utterances double as accessible tap input. */
export const EXAMPLE_PHRASES = [
  {
    id: "example-scholarship",
    icon: "book",
    text: {
      en: "I want to apply for a scholarship.",
      hi: "मुझे छात्रवृत्ति का फॉर्म भरना है।",
    },
  },
  {
    id: "example-pan",
    icon: "idCard",
    text: {
      en: "I want to make a PAN card.",
      hi: "मुझे पैन कार्ड बनवाना है।",
    },
  },
  {
    id: "example-income",
    icon: "file",
    text: {
      en: "How do I get an income certificate?",
      hi: "आय प्रमाण पत्र कैसे बनवाऊँ?",
    },
  },
  {
    id: "example-kisan",
    icon: "sprout",
    text: {
      en: "Tell me about PM-KISAN.",
      hi: "पीएम किसान योजना के बारे में बताइए।",
    },
  },
];

export const STARTERS = [
  {
    id: "find-scheme",
    icon: "search",
    title: { en: "Find a scheme", hi: "योजना खोजें" },
    hint: { en: "Answer five short questions.", hi: "पाँच छोटे उत्तर दें।" },
    phrase: { en: "I want to find a government scheme.", hi: "मुझे सरकारी योजना चाहिए।" },
  },
  {
    id: "get-document",
    icon: "idCard",
    title: { en: "Get a document", hi: "दस्तावेज़ बनवाएँ" },
    hint: { en: "Aadhaar, PAN, Voter ID and more.", hi: "आधार, पैन, वोटर आईडी और अन्य।" },
    phrase: { en: "I want to make a PAN card.", hi: "मुझे पैन कार्ड बनवाना है।" },
  },
  {
    id: "ask-question",
    icon: "help",
    title: { en: "Ask a question", hi: "सवाल पूछें" },
    hint: { en: "Common doubts, short answers.", hi: "आम सवालों के छोटे उत्तर।" },
    phrase: { en: "I have a question.", hi: "मेरा एक सवाल है।" },
    action: "faqTopics",
  },
];

/** Lightweight normaliser shared by the lexicon helpers. */
function normalise(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[०]/g, "0")
    .replace(/[१]/g, "1")
    .replace(/[२]/g, "2")
    .replace(/[३]/g, "3")
    .replace(/[४]/g, "4")
    .replace(/[५]/g, "5")
    .replace(/[६]/g, "6")
    .replace(/[७]/g, "7")
    .replace(/[८]/g, "8")
    .replace(/[९]/g, "9")
    .replace(/[|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Match a keyword without treating short tokens ("sc", "pan", "na") as parts
 * of longer words. This prevents "scholarship" from becoming category SC.
 */
function keywordHit(haystack, rawNeedle) {
  const needle = normalise(rawNeedle);
  if (!haystack || !needle) return false;

  // Short Latin tokens must stand alone: "sc" is not "scholarship".
  if (/^[a-z0-9]{1,4}$/.test(needle)) {
    return new RegExp(`(^|[^a-z0-9])${needle}($|[^a-z0-9])`).test(haystack);
  }

  // Devanagari single words can take a suffix ("किसानों") but must not match
  // inside another word ("छात्र" inside "छात्रवृत्ति"). Combining matras and a
  // few independent vowels are allowed between the stem and the boundary.
  if (/[\u0900-\u097F]/.test(needle) && !needle.includes(" ")) {
    const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const suffix = "[ािीुूृॄेैोौंःँ़्ॅॉ\u0913\u0907\u0908\u090F]*";
    return new RegExp(
      `(^|[^\\u0900-\\u097F])${escaped}${suffix}(?=$|[^\\u0900-\\u097F])`
    ).test(haystack);
  }

  return haystack.includes(needle);
}

/** Return an option (or null) that loosely matches the spoken words. */
export function matchOption(groupName, text) {
  const options = OPTION_GROUPS[groupName] || [];
  const haystack = normalise(text);
  if (!haystack) return null;
  let best = null;
  let bestScore = 0;
  for (const option of options) {
    const words = [
      ...(option.keywords?.en || []),
      ...(option.keywords?.hi || []),
      ...(option.keywords?.roman || []),
      ...(option.label?.en ? [option.label.en] : []),
      ...(option.label?.hi ? [option.label.hi] : []),
    ];
    let score = 0;
    for (const word of words) {
      if (keywordHit(haystack, word)) {
        score += normalise(word).includes(" ") ? 2 : 1;
      }
    }
    if (score > bestScore) {
      best = option;
      bestScore = score;
    }
  }
  return best;
}

export function getOption(groupName, id) {
  return (OPTION_GROUPS[groupName] || []).find((item) => item.id === id) || null;
}

export function optionLabel(groupName, id, lang) {
  const option = getOption(groupName, id);
  if (!option) return lang === "hi" ? "अज्ञात" : "Unknown";
  return option.label[lang] || option.label.en;
}

const HINDI_NUMBERS = {
  दस: 10,
  ग्यारह: 11,
  बारह: 12,
  तेरह: 13,
  चौदह: 14,
  पंद्रह: 15,
  पन्द्रह: 15,
  सोलह: 16,
  सत्रह: 17,
  अठारह: 18,
  उन्नीस: 19,
  बीस: 20,
  इक्कीस: 21,
  बाईस: 22,
  तेईस: 23,
  चौबीस: 24,
  पच्चीस: 25,
  छब्बीस: 26,
  सत्ताईस: 27,
  अट्ठाईस: 28,
  उनतीस: 29,
  तीस: 30,
  इकतीस: 31,
  बत्तीस: 32,
  तैंतीस: 33,
  चौंतीस: 34,
  पैंतीस: 35,
  छत्तीस: 36,
  सैंतीस: 37,
  अड़तीस: 38,
  उनतालीस: 39,
  चालीस: 40,
  इकतालीस: 41,
  बयालीस: 42,
  तैंतालीस: 43,
  चवालीस: 44,
  पैंतालीस: 45,
  छियालीस: 46,
  सैंतालीस: 47,
  अड़तालीस: 48,
  उनचास: 49,
  पचास: 50,
  इक्यावन: 51,
  बावन: 52,
  तिरपन: 53,
  चौवन: 54,
  पचपन: 55,
  छप्पन: 56,
  सत्तावन: 57,
  अट्ठावन: 58,
  उनसठ: 59,
  साठ: 60,
  इकसठ: 61,
  बासठ: 62,
  तिरसठ: 63,
  चौंसठ: 64,
  पैंसठ: 65,
  छियासठ: 66,
  सड़सठ: 67,
  अड़सठ: 68,
  उनहत्तर: 69,
  सत्तर: 70,
  पचहत्तर: 75,
  अस्सी: 80,
  नब्बे: 90,
};

const ROMAN_HINDI_NUMBERS = {
  das: 10,
  gyarah: 11,
  barah: 12,
  terah: 13,
  chaudah: 14,
  pandrah: 15,
  solah: 16,
  satrah: 17,
  atharah: 18,
  unnis: 19,
  bees: 20,
  ikees: 21,
  bais: 22,
  teis: 23,
  chaubis: 24,
  pachees: 25,
  chhabbis: 26,
  sattais: 27,
  atthais: 28,
  untees: 29,
  tees: 30,
  iktees: 31,
  battees: 32,
  taintees: 33,
  chauntees: 34,
  paintees: 35,
  chhattees: 36,
  saintis: 37,
  adtees: 38,
  unchalis: 39,
  chalees: 40,
  iktalis: 41,
  bayalis: 42,
  taintalis: 43,
  chavalis: 44,
  paintalis: 45,
  chhiyalis: 46,
  saintalis: 47,
  adtalis: 48,
  unchaas: 49,
  pachas: 50,
  pachpan: 55,
  saath: 60,
  painsath: 65,
  sattar: 70,
  assi: 80,
  nabbe: 90,
};

const ENGLISH_TENS = {
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
};

const ENGLISH_UNITS = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
};

const ENGLISH_TEENS = {
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
};

/**
 * Parse a spoken age. Understands digits, Devanagari digits, Hindi/Devanagari
 * number words and Roman-Hindi/English number words. Returns null when the
 * sentence does not contain a believable age, so the UI can show age groups.
 */
export function parseAge(text) {
  const value = normalise(text);
  if (!value) return null;

  const digitMatch = value.match(/\b(\d{1,3})\b/);
  if (digitMatch) {
    const number = Number(digitMatch[1]);
    if (number >= 1 && number <= 120) return number;
  }

  const tokens = value.replace(/[^a-z\u0900-\u097f0-9 ]+/g, " ").split(" ").filter(Boolean);
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (HINDI_NUMBERS[token] != null) return HINDI_NUMBERS[token];
    if (ROMAN_HINDI_NUMBERS[token] != null) return ROMAN_HINDI_NUMBERS[token];
    if (ENGLISH_TEENS[token] != null) return ENGLISH_TEENS[token];
    if (ENGLISH_TENS[token] != null) {
      const next = tokens[i + 1];
      if (next && ENGLISH_UNITS[next] != null) return ENGLISH_TENS[token] + ENGLISH_UNITS[next];
      return ENGLISH_TENS[token];
    }
  }
  return null;
}

/** Parse an income band from numbers like "2 lakh" or spoken words. */
export function parseSpokenIncome(text) {
  const value = normalise(text);
  if (!value) return null;

  const direct = matchOption("income", value);
  if (direct) return direct.id;

  const numeric = value.match(/(\d+(?:\.\d+)?)\s*(lakh|lac|लाख)/);
  if (numeric) {
    const lakhs = Number(numeric[1]);
    if (Number.isFinite(lakhs)) {
      if (lakhs < 1) return "under1";
      if (lakhs <= 2.5) return "1to2.5";
      if (lakhs <= 3.5) return "2.5to3.5";
      return "above3.5";
    }
  }

  if (/ढाई|dhai/.test(value)) return "1to2.5";
  if (/साढ़े तीन|sadhe teen|sadheteen/.test(value)) return "2.5to3.5";
  if (/डेढ़|dedh/.test(value)) return "1to2.5";
  if (/चार लाख|char lakh|4 lakh/.test(value)) return "above3.5";
  if (/तीन लाख|teen lakh|3 lakh/.test(value)) return "2.5to3.5";
  if (/दो लाख|do lakh|2 lakh/.test(value)) return "1to2.5";
  if (/एक लाख|ek lakh|1 lakh/.test(value)) return "1to2.5";
  return null;
}

/** Seed profile answers the person already told us in the first sentence. */
export function inferProfile(text) {
  const inferred = {};
  const occupation = matchOption("occupation", text);
  if (occupation) inferred.occupation = occupation.id;
  const gender = matchOption("gender", text);
  if (gender) inferred.gender = gender.id;
  const category = matchOption("category", text);
  if (category) inferred.category = category.id;
  const age = parseAge(text);
  if (age) inferred.age = age;
  const income = parseSpokenIncome(text);
  if (income) inferred.income = income;
  return inferred;
}

export function formatLakh(value) {
  if (value == null) return "";
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

/** A friendly label for a stored age answer. */
export function profileAgeLabel(profile, lang) {
  if (!profile) return "";
  if (profile.age != null) {
    return lang === "hi" ? `${profile.age} वर्ष` : `${profile.age} years`;
  }
  if (Array.isArray(profile.ageRange)) {
    const group = AGE_GROUPS.find(
      (item) => item.min === profile.ageRange[0] && item.max === profile.ageRange[1]
    );
    if (group) return group.label[lang] || group.label.en;
    return `${profile.ageRange[0]}–${profile.ageRange[1]}`;
  }
  return lang === "hi" ? "उम्र नहीं बताई" : "Age not given";
}

export function ageRangeLabel(ageRange, lang) {
  if (!ageRange) return "";
  const group = AGE_GROUPS.find(
    (item) => item.min === ageRange[0] && item.max === ageRange[1]
  );
  if (group) return group.label[lang] || group.label.en;
  return `${ageRange[0]}–${ageRange[1]}`;
}

export function normaliseText(text) {
  return normalise(text);
}
