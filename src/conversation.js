/**
 * conversation.js — the hands-free conversation state machine.
 *
 * It is a pure reducer: given a state and an action it returns the next state,
 * including the bilingual sentence the interface should display and speak.
 * Side effects (speech, localStorage, navigation) stay in the UI layer.
 *
 * Main phases
 *   greet → intentConfirm → profile → results → reading → done
 *   greet → docPick → docGuide
 *   greet → faqTopics → faq
 *   any → unsupported / fallback
 *
 * The user can leave any path with "show papers", and can interrupt speech with
 * the microphone button (handled in App/useVoice, not in this pure reducer).
 */

import schemesFile from "./data/schemes.json";
import faqsFile from "./data/faq.json";
import documentsFile from "./data/documents.json";
import {
  PROFILE_ORDER,
  OPTION_GROUPS,
  AGE_GROUPS,
  getOption,
  parseAge,
  parseSpokenIncome,
  inferProfile,
  matchOption,
  optionLabel,
  profileAgeLabel,
  ageRangeLabel,
  INCOME_BANDS,
  GENDERS,
  CATEGORIES,
} from "./lexicon.js";
import {
  ELIGIBLE,
  CHECK,
  NOT_MATCHING,
  evaluateSchemes,
  pickTopResult,
  countResults,
  describeProfile,
} from "./eligibility.js";
import {
  parseCommand,
  parseYesNo,
  findSchemeMatches,
  findFaqMatches,
  findDocumentMatches,
  countKeywordHits,
  matchesKeyword,
  normaliseText,
  wordCount,
  SCHEME_WORDS,
  DOCUMENT_ACTION_WORDS,
  QUESTION_WORDS,
  DOUBT_WORDS,
} from "./voice.js";

export const schemes = schemesFile.schemes;
export const faqs = faqsFile.faqs;
export const documents = documentsFile.documents;

export const schemeById = Object.fromEntries(schemes.map((item) => [item.id, item]));
export const documentsById = Object.fromEntries(documents.map((item) => [item.id, item]));
export const faqById = Object.fromEntries(faqs.map((item) => [item.id, item]));

/** The five guided documents from the brief. */
export const GUIDE_DOCUMENTS = ["aadhaar", "pan", "voterId", "drivingLicence", "incomeCertificate"]
  .map((id) => documentsById[id])
  .filter(Boolean);

export const PHASES = {
  GREET: "greet",
  INTENT_CONFIRM: "intentConfirm",
  PROFILE: "profile",
  RESULTS: "results",
  READING: "reading",
  DOC_PICK: "docPick",
  DOC_GUIDE: "docGuide",
  FAQ_TOPICS: "faqTopics",
  FAQ: "faq",
  UNSUPPORTED: "unsupported",
};

const P = (en, hi) => ({ en, hi });

export const PROFILE_QUESTIONS = {
  occupation: {
    group: "occupation",
    icon: "briefcase",
    prompt: P(
      "What do you do? Choose student, farmer, shop owner, artisan or worker.",
      "आप क्या करते हैं? छात्र, किसान, दुकानदार, कारीगर या मज़दूर चुनें।"
    ),
  },
  age: {
    group: "age",
    icon: "user",
    prompt: P(
      "How old are you? Say your age, or choose an age group.",
      "आपकी उम्र कितनी है? संख्या बोलें या उम्र-समूह चुनें।"
    ),
  },
  income: {
    group: "income",
    icon: "rupee",
    prompt: P(
      "What is your family income in a year? Choose a band.",
      "आपके परिवार की सालाना आय कितनी है? एक श्रेणी चुनें।"
    ),
  },
  gender: {
    group: "gender",
    icon: "user",
    prompt: P(
      "What gender should I use for scheme rules? You can prefer not to say.",
      "योजना के नियमों के लिए आपका लिंग क्या है? आप नहीं भी बता सकते हैं।"
    ),
  },
  category: {
    group: "category",
    icon: "layers",
    prompt: P(
      "Which category do you belong to? General, OBC, SC or ST.",
      "आप किस वर्ग से हैं? सामान्य, ओबीसी, एससी या एसटी।"
    ),
  },
};

const GREETING_PROMPT = P(
  "Namaste. Ask me about a government scheme, a document, or a doubt.",
  "नमस्ते। सरकारी योजना, दस्तावेज़ या किसी सवाल के बारे में पूछिए।"
);

const UNCLEAR_PROMPT = P(
  "I did not catch that. Say a scheme, a document, or a question.",
  "मैं समझ नहीं पाया। योजना, दस्तावेज़ या सवाल बोलिए।"
);

const TAP_INSTEAD_PROMPT = P(
  "Let us tap instead. What do you need?",
  "चलिए, टैप करते हैं। आपको क्या चाहिए?"
);

export const UNKNOWN_DOUBT_PROMPT = P(
  "I do not know this yet. Please check the official portal or ask at your nearest eMitra.",
  "मुझे अभी यह नहीं पता। आधिकारिक पोर्टल देखें या अपने नज़दीकी eMitra पर पूछें।"
);

const CAN_DO_PROMPT = P(
  "I can find schemes, explain five documents, or answer common questions. Try one below.",
  "मैं योजनाएँ खोज सकता हूँ, पाँच दस्तावेज़ समझा सकता हूँ या आम सवालों के उत्तर दे सकता हूँ। नीचे एक चुनें।"
);

const EMPTY_PROFILE = () => ({
  occupation: null,
  age: null,
  ageRange: null,
  income: null,
  gender: null,
  category: null,
});

/** Validate anything coming back from localStorage. */
export function sanitiseProfile(input) {
  const clean = EMPTY_PROFILE();
  if (!input || typeof input !== "object") return clean;
  if (OPTION_GROUPS.occupation.some((item) => item.id === input.occupation)) {
    clean.occupation = input.occupation;
  }
  const numericAge = Number(input.age);
  if (Number.isInteger(numericAge) && numericAge >= 1 && numericAge <= 120) {
    clean.age = numericAge;
  }
  if (Array.isArray(input.ageRange) && input.ageRange.length === 2) {
    const group = AGE_GROUPS.find(
      (item) => item.min === Number(input.ageRange[0]) && item.max === Number(input.ageRange[1])
    );
    if (group) clean.ageRange = [group.min, group.max];
  }
  if (OPTION_GROUPS.income.some((item) => item.id === input.income)) clean.income = input.income;
  if (OPTION_GROUPS.gender.some((item) => item.id === input.gender)) clean.gender = input.gender;
  if (OPTION_GROUPS.category.some((item) => item.id === input.category)) {
    clean.category = input.category;
  }
  return clean;
}

export function isAnswered(profile, key) {
  if (!profile) return false;
  if (key === "age") return profile.age != null || Array.isArray(profile.ageRange);
  return Boolean(profile[key]);
}

export function createConversation(storedProfile) {
  return {
    phase: PHASES.GREET,
    prompt: GREETING_PROMPT,
    revision: 0,
    profile: sanitiseProfile(storedProfile),
    questionQueue: [],
    questionPos: 0,
    questionKey: null,
    optionsKind: null,
    showTapCards: false,
    missCount: 0,
    intent: null,
    pendingSchemeId: null,
    offeredSchemeId: null,
    chosenSchemeId: null,
    results: null,
    reading: null,
    guide: null,
    faqId: null,
    returnTo: null,
  };
}

/* -------------------------------------------------------------------------- */
/* Small prompt builders                                                      */
/* -------------------------------------------------------------------------- */

function schemeName(scheme, lang) {
  return scheme?.name?.[lang] || scheme?.name?.en || "";
}

function docName(doc, lang) {
  return doc?.name?.[lang] || doc?.name?.en || "";
}

function say(state, prompt, patch = {}) {
  return {
    ...state,
    ...patch,
    prompt,
    revision: state.revision + 1,
  };
}

function readGroupAloud(group, lang) {
  const labels = (OPTION_GROUPS[group] || []).map((item) => item.label[lang] || item.label.en);
  const prefix = lang === "hi" ? "टैप करें।" : "Tap below.";
  return `${prefix} ${labels.join(", ")}.`;
}

function nextMiss(state) {
  const missCount = Math.min(2, (state.missCount || 0) + 1);
  return {
    missCount,
    showTapCards: missCount >= 2,
  };
}

/* -------------------------------------------------------------------------- */
/* Profile flow                                                               */
/* -------------------------------------------------------------------------- */

function askQuestion(state, queue, position) {
  if (!queue.length || position >= queue.length) return enterResults(state);
  const key = queue[position];
  const question = PROFILE_QUESTIONS[key];
  return say(state, question.prompt, {
    phase: PHASES.PROFILE,
    questionQueue: queue,
    questionPos: position,
    questionKey: key,
    optionsKind: "profile",
    showTapCards: false,
    missCount: 0,
  });
}

function beginProfile(state) {
  const queue = PROFILE_ORDER.filter((key) => !isAnswered(state.profile, key));
  if (!queue.length) return enterResults(state);
  return askQuestion(state, queue, 0);
}

function answerProfile(state, key, value) {
  const profile = { ...state.profile };
  if (key === "occupation") profile.occupation = value;
  if (key === "income") profile.income = value;
  if (key === "gender") profile.gender = value;
  if (key === "category") profile.category = value;
  if (key === "age") {
    if (value && typeof value === "object" && Array.isArray(value.ageRange)) {
      profile.ageRange = value.ageRange;
      profile.age = null;
    } else if (Number.isFinite(Number(value))) {
      const parsed = Number(value);
      if (parsed >= 1 && parsed <= 120) {
        profile.age = parsed;
        profile.ageRange = null;
      }
    }
  }
  const nextState = { ...state, profile, missCount: 0, showTapCards: false };
  return askQuestion(nextState, state.questionQueue, state.questionPos + 1);
}

/** Try to understand a spoken answer to the current profile question. */
function interpretProfileAnswer(state, text) {
  const key = state.questionKey;
  if (!key) return null;

  if (key === "age") {
    const age = parseAge(text);
    if (age != null) return { value: age };
    const group = matchOption("age", text);
    if (group) return { value: { ageRange: [group.min, group.max] } };
    return null;
  }

  if (key === "income") {
    const spokenIncome = parseSpokenIncome(text);
    if (spokenIncome) return { value: spokenIncome };
    const option = matchOption("income", text);
    return option ? { value: option.id } : null;
  }

  const option = matchOption(state.questionKey === "occupation" ? "occupation" : key, text);
  return option ? { value: option.id } : null;
}

function profileBack(state) {
  if (!state.questionQueue.length) return say(state, GREETING_PROMPT, { phase: PHASES.GREET });
  const position = Math.max(0, state.questionPos - 1);
  return askQuestion(state, state.questionQueue, position);
}

function profileSkip(state) {
  const nextPosition = state.questionPos + 1;
  if (nextPosition >= state.questionQueue.length) {
    return enterResults({ ...state, missCount: 0, showTapCards: false });
  }
  return askQuestion(state, state.questionQueue, nextPosition);
}

function reReadProfileOptions(state) {
  const group = PROFILE_QUESTIONS[state.questionKey]?.group || "occupation";
  return say(state, P(readGroupAloud(group, "en"), readGroupAloud(group, "hi")), {
    phase: PHASES.PROFILE,
    optionsKind: "profile",
    showTapCards: true,
  });
}

/* -------------------------------------------------------------------------- */
/* Results                                                                    */
/* -------------------------------------------------------------------------- */

/** Short names keep spoken result lists comfortably under twenty words. */
const SPOKEN_NAMES = {
  "pms-sc": { en: "SC Post Matric", hi: "एससी पोस्ट मैट्रिक" },
  nmmss: { en: "NMMSS", hi: "एनएमएमएसएस" },
  pmjjby: { en: "PM Jeevan Jyoti", hi: "पीएम जीवन ज्योति" },
  pmsby: { en: "PM Suraksha Bima", hi: "पीएम सुरक्षा बीमा" },
  apy: { en: "Atal Pension", hi: "अटल पेंशन" },
  "pm-kisan": { en: "PM-KISAN", hi: "पीएम-किसान" },
  "pm-mudra": { en: "PM Mudra", hi: "पीएम मुद्रा" },
  "pm-vishwakarma": { en: "PM Vishwakarma", hi: "पीएम विश्वकर्मा" },
  pmuy: { en: "PM Ujjwala", hi: "पीएम उज्ज्वला" },
  smile: { en: "SMILE", hi: "स्माइल" },
};

function spokenSchemeName(scheme, lang) {
  return SPOKEN_NAMES[scheme?.id]?.[lang] || schemeName(scheme, lang);
}

/**
 * Read eligible names aloud, then offer the top match. Names are added only
 * while the sentence stays within the short-reply budget; the screen always
 * has the complete list.
 */
function buildResultsPrompt(results) {
  const eligible = results.filter((item) => item.status === ELIGIBLE);
  const check = results.filter((item) => item.status === CHECK);
  const top = pickTopResult(results);

  if (!top) {
    return P(
      "No scheme fully matches. Open Not matching to see the failed rule. You can change your answers.",
      "कोई योजना पूरी तरह मेल नहीं खाती। 'मेल नहीं' में असफल नियम देखें। आप उत्तर बदल सकते हैं।"
    );
  }

  const focus = eligible.length ? eligible : check;
  const englishNames = [];
  for (const item of focus) {
    const next = [...englishNames, spokenSchemeName(item.scheme, "en")];
    const line = `${eligible.length ? "Eligible" : "To check"}: ${next.join(", ")}.`;
    if (wordCount(line) <= 13) englishNames.push(spokenSchemeName(item.scheme, "en"));
    else break;
  }
  const hindiNames = [];
  for (const item of focus) {
    const next = [...hindiNames, spokenSchemeName(item.scheme, "hi")];
    const line = `${eligible.length ? "पात्र" : "जाँचें"}: ${next.join(", ")}।`;
    if (wordCount(line) <= 13) hindiNames.push(spokenSchemeName(item.scheme, "hi"));
    else break;
  }
  const englishOmitted = focus.length > englishNames.length;
  const hindiOmitted = focus.length > hindiNames.length;

  const englishHead = eligible.length ? "Eligible" : "To check";
  const hindiHead = eligible.length ? "पात्र" : "जाँचें";
  const englishList = `${englishNames.join(", ")}${englishOmitted ? ", and more" : ""}`;
  const hindiList = `${hindiNames.join(", ")}${hindiOmitted ? ", और अन्य" : ""}`;

  return P(
    `${englishHead}: ${englishList}. Best: ${spokenSchemeName(
      top.scheme,
      "en"
    )}. Create its papers?`,
    `${hindiHead}: ${hindiList}। सबसे उपयुक्त: ${spokenSchemeName(
      top.scheme,
      "hi"
    )}। इसके कागज़ बनाएँ?`
  );
}

function enterResults(state) {
  const results = evaluateSchemes(schemes, state.profile);
  const top = pickTopResult(results);
  const prompt = buildResultsPrompt(results);

  return say(state, prompt, {
    phase: PHASES.RESULTS,
    results,
    offeredSchemeId: top?.scheme?.id || null,
    optionsKind: null,
    questionKey: null,
    questionQueue: [],
    showTapCards: false,
    missCount: 0,
    profile: state.profile,
  });
}

function resultsPrompt(state) {
  if (!state.results?.length) {
    return P(
      "Tap a scheme to see why. You can also change your answers.",
      "कारण देखने के लिए योजना चुनें। आप उत्तर भी बदल सकते हैं।"
    );
  }
  return buildResultsPrompt(state.results);
}

/* -------------------------------------------------------------------------- */
/* Scheme reading                                                             */
/* -------------------------------------------------------------------------- */

export function readingItemsForScheme(scheme) {
  if (!scheme) return [];
  return [
    ...scheme.docIds.map((docId) => ({ kind: "doc", docId })),
    ...scheme.steps.map((_, index) => ({ kind: "step", index })),
  ];
}

export function readingIndexText(reading, index, lang) {
  if (!reading) return null;
  const items = reading.items || [];
  const scheme = schemeById[reading.schemeId];
  if (index >= items.length) {
    return {
      label: lang === "hi" ? "पूरा हुआ" : "Complete",
      text:
        lang === "hi"
          ? "सभी दस्तावेज़ और चार चरण पूरे हुए। मेरे कागज़ खोलकर टिक करें।"
          : "All documents and four steps are read. Open Mere Kaagaz to tick them.",
    };
  }
  const item = items[index];
  if (item.kind === "doc") {
    const doc = documentsById[item.docId];
    const docNumber = items.slice(0, index + 1).filter((entry) => entry.kind === "doc").length;
    const totalDocs = items.filter((entry) => entry.kind === "doc").length;
    return {
      label:
        lang === "hi" ? `दस्तावेज़ ${docNumber} / ${totalDocs}` : `Document ${docNumber} of ${totalDocs}`,
      text: docName(doc, lang),
      docId: item.docId,
      kind: "doc",
    };
  }
  const stepNumber = items.slice(0, index + 1).filter((entry) => entry.kind === "step").length;
  const step = scheme?.steps?.[item.index];
  return {
    label: lang === "hi" ? `चरण ${stepNumber} / 4` : `Step ${stepNumber} of 4`,
    text: step?.[lang] || step?.en || "",
    kind: "step",
  };
}

function readingPrompt(reading, index) {
  const scheme = schemeById[reading?.schemeId];
  const view = readingIndexText(reading, index, "en");
  const viewHi = readingIndexText(reading, index, "hi");
  if (!view) return GREETING_PROMPT;

  if (index >= reading.items.length) {
    return P(
      `That is all for ${schemeName(scheme, "en")}. Say how do I get a missing document, or open Mere Kaagaz.`,
      `${schemeName(scheme, "hi")} के लिए यह सब है। गुम दस्तावेज़ कैसे मिले, पूछें या मेरे कागज़ खोलें।`
    );
  }

  if (view.kind === "doc") {
    return P(
      `Document: ${view.text}. Ask how to get it, or say next.`,
      `दस्तावेज़: ${viewHi.text}। इसके बारे में पूछें या अगला कहें।`
    );
  }

  const baseEn = `${view.label}: ${view.text}`;
  const baseHi = `${viewHi.label}: ${viewHi.text}`;
  const suffixEn = wordCount(baseEn) <= 15 ? " Say next." : "";
  const suffixHi = wordCount(baseHi) <= 15 ? " अगला कहें।" : "";
  return P(
    `${baseEn}${suffixEn}`.replace(/\.\s*$/, "."),
    `${baseHi}${suffixHi}`.replace(/।\s*$/, "।")
  );
}

function openScheme(state, schemeId) {
  const scheme = schemeById[schemeId];
  if (!scheme) return state;
  const reading = {
    schemeId,
    items: readingItemsForScheme(scheme),
    index: 0,
  };
  return say(state, readingPrompt(reading, 0), {
    phase: PHASES.READING,
    reading,
    guide: null,
    chosenSchemeId: schemeId,
    offeredSchemeId: schemeId,
    optionsKind: null,
    showTapCards: false,
    missCount: 0,
  });
}

function setReadingIndex(state, index) {
  if (!state.reading) return state;
  const clamped = Math.max(0, Math.min(state.reading.items.length, index));
  const reading = { ...state.reading, index: clamped };
  return say(state, readingPrompt(reading, clamped), {
    phase: PHASES.READING,
    reading,
    optionsKind: null,
    missCount: 0,
  });
}

function firstMissingDocId(state) {
  const scheme = schemeById[state.reading?.schemeId];
  if (!scheme) return null;
  const current = state.reading?.items?.[state.reading.index];
  if (current?.kind === "doc") return current.docId;
  return scheme.docIds[0] || null;
}

/* -------------------------------------------------------------------------- */
/* Document guides                                                            */
/* -------------------------------------------------------------------------- */

function guidePrompt(guide) {
  const doc = documentsById[guide.docId];
  if (!doc) return GREETING_PROMPT;
  if (guide.stage === "need" || guide.stepIndex < 0) {
    return P(
      `For ${docName(doc, "en")}, you need ${doc.need.en} Hear the steps?`,
      `${docName(doc, "hi")} के लिए ${doc.need.hi} चरण सुनें?`
    );
  }
  if (guide.stepIndex >= doc.steps.length) {
    return P(
      `That is the last step for ${docName(doc, "en")}. Say back, or ask another question.`,
      `${docName(doc, "hi")} का आखिरी चरण यही है। पीछे कहें या दूसरा सवाल पूछें।`
    );
  }
  const step = doc.steps[guide.stepIndex];
  return P(`Step ${guide.stepIndex + 1}: ${step.en}`, `चरण ${guide.stepIndex + 1}: ${step.hi}`);
}

function openDocumentGuide(state, docId, returnTo = null) {
  const doc = documentsById[docId];
  if (!doc) return state;
  const guide = { docId, stage: "need", stepIndex: -1 };
  return say(state, guidePrompt(guide), {
    phase: PHASES.DOC_GUIDE,
    guide,
    returnTo: returnTo ?? state.returnTo ?? null,
    optionsKind: "yesno",
    missCount: 0,
    showTapCards: false,
  });
}

function guideNext(state) {
  if (!state.guide) return state;
  const doc = documentsById[state.guide.docId];
  if (!doc) return state;
  if (state.guide.stage === "need") {
    const guide = { ...state.guide, stage: "steps", stepIndex: 0 };
    return say(state, guidePrompt(guide), {
      phase: PHASES.DOC_GUIDE,
      guide,
      optionsKind: null,
      missCount: 0,
    });
  }
  if (state.guide.stepIndex + 1 >= doc.steps.length) {
    const guide = { ...state.guide, stepIndex: doc.steps.length };
    return say(state, guidePrompt(guide), {
      phase: PHASES.DOC_GUIDE,
      guide,
      optionsKind: null,
      missCount: 0,
    });
  }
  const guide = { ...state.guide, stepIndex: state.guide.stepIndex + 1 };
  return say(state, guidePrompt(guide), {
    phase: PHASES.DOC_GUIDE,
    guide,
    optionsKind: null,
    missCount: 0,
  });
}

function guideBack(state) {
  if (!state.guide) return state;
  if (state.guide.stage === "need" || state.guide.stepIndex <= 0) {
    const guide = { ...state.guide, stage: "need", stepIndex: -1 };
    return say(state, guidePrompt(guide), {
      phase: PHASES.DOC_GUIDE,
      guide,
      optionsKind: "yesno",
    });
  }
  const guide = {
    ...state.guide,
    stepIndex: Math.min(state.guide.stepIndex - 1, documentsById[state.guide.docId].steps.length),
  };
  return say(state, guidePrompt(guide), {
    phase: PHASES.DOC_GUIDE,
    guide,
    optionsKind: null,
  });
}

function leaveGuide(state) {
  if (state.returnTo?.reading) {
    const reading = state.returnTo.reading;
    return say(state, readingPrompt(reading, reading.index), {
      phase: PHASES.READING,
      reading,
      guide: null,
      returnTo: null,
      optionsKind: null,
    });
  }
  return say(state, P("Okay. Ask about another document, scheme, or question.", "ठीक है। दूसरा दस्तावेज़, योजना या सवाल पूछिए।"), {
    phase: PHASES.GREET,
    guide: null,
    returnTo: null,
    optionsKind: null,
    showTapCards: false,
  });
}

function enterDocumentPick(state) {
  return say(
    state,
    P(
      "Which document? Aadhaar, PAN, Voter ID, driving licence, or income certificate.",
      "कौन-सा दस्तावेज़? आधार, पैन, वोटर आईडी, ड्राइविंग लाइसेंस या आय प्रमाण पत्र।"
    ),
    {
      phase: PHASES.DOC_PICK,
      optionsKind: "documents",
      missCount: 0,
      showTapCards: false,
      guide: null,
    }
  );
}

/* -------------------------------------------------------------------------- */
/* FAQ / intent routing                                                       */
/* -------------------------------------------------------------------------- */

function enterFaqTopics(state) {
  return say(state, P("Which question should I answer?", "मैं किस सवाल का उत्तर दूँ?"), {
    phase: PHASES.FAQ_TOPICS,
    optionsKind: "faqs",
    missCount: 0,
    showTapCards: false,
  });
}

function enterFaq(state, faqId) {
  const faq = faqById[faqId];
  if (!faq) return state;
  return say(state, faq.answer, {
    phase: PHASES.FAQ,
    faqId,
    optionsKind: null,
    showTapCards: false,
    missCount: 0,
  });
}

const GREETING_WORDS = [
  "hello",
  "hi",
  "hey",
  "namaste",
  "namaskar",
  "good morning",
  "good evening",
  "नमस्ते",
  "नमस्कार",
  "हैलो",
];

function onlyGreeting(text) {
  const clean = normaliseText(text);
  if (!clean) return false;
  const hits = countKeywordHits(clean, GREETING_WORDS);
  return hits > 0 && clean.split(" ").length <= 4;
}

/**
 * Decide whether a free sentence is about a scheme, a document, or a doubt.
 * The scoring keeps generic words ("scholarship") from silently picking one
 * particular scheme.
 */
export function detectRequest(text) {
  const schemeMatch = findSchemeMatches(text, schemes);
  const faqMatches = findFaqMatches(text, faqs);
  const docMatches = findDocumentMatches(text, documents);
  const hasSchemeWords = countKeywordHits(text, SCHEME_WORDS) > 0;
  const hasDocAction = countKeywordHits(text, DOCUMENT_ACTION_WORDS) > 0;
  const hasQuestion = countKeywordHits(text, QUESTION_WORDS) > 0;
  const hasDoubtMeta = countKeywordHits(text, DOUBT_WORDS) > 0;
  const docTop = docMatches[0] || null;
  const faqTop = faqMatches[0] || null;

  if (onlyGreeting(text)) return { kind: "greeting" };

  // Explicit "make me a PAN card" should be a guide, even if a FAQ mentions it.
  if (docTop && (hasDocAction || !faqTop)) {
    return { kind: "document", doc: docTop.doc, score: docTop.score };
  }

  // Strong doubt with no named scheme.
  if (faqTop && faqTop.score >= 2 && !schemeMatch.best) {
    return { kind: "faq", faq: faqTop.faq };
  }

  if (schemeMatch.best || hasSchemeWords) {
    return {
      kind: "scheme",
      scheme: schemeMatch.best,
      original: findSchemeMatches(text, schemes),
    };
  }

  if (faqTop) return { kind: "faq", faq: faqTop.faq };

  if (docTop) {
    return { kind: "document", doc: docTop.doc, score: docTop.score };
  }

  if (hasDocAction && hasQuestion) return { kind: "documentPick" };

  // "I have a question" without content opens the common-question cards.
  if (hasDoubtMeta) return { kind: "doubtTopics" };

  if (hasQuestion) return { kind: "unknownDoubt" };

  return { kind: "unknown" };
}

function startSchemeIntent(state, request, text) {
  const inferred = inferProfile(text);
  const profile = { ...state.profile };
  for (const key of Object.keys(inferred)) {
    if (key === "age") {
      if (!isAnswered(profile, "age")) profile.age = inferred.age;
    } else if (!profile[key]) {
      profile[key] = inferred[key];
    }
  }
  const scheme = request.scheme || null;

  const prompt = scheme
    ? P(
        `You asked about ${schemeName(scheme, "en")}. Should I ask five quick questions?`,
        `आपने ${schemeName(scheme, "hi")} के बारे में पूछा। क्या मैं पाँच छोटे प्रश्न पूछूँ?`
      )
    : P(
        "You want help finding a scheme. Should I ask five quick questions?",
        "आप योजना खोजना चाहते हैं। क्या मैं पाँच छोटे प्रश्न पूछूँ?"
      );

  return say(state, prompt, {
    phase: PHASES.INTENT_CONFIRM,
    intent: "scheme",
    pendingSchemeId: scheme?.id || null,
    profile,
    optionsKind: "yesno",
    questionKey: null,
    questionQueue: [],
    showTapCards: false,
    missCount: 0,
  });
}

function startDocumentIntent(state, docId, returnTo = null) {
  if (!docId) return enterDocumentPick(state);
  return openDocumentGuide(state, docId, returnTo);
}

function markUnsupported(state, kind) {
  const prompt = kind === "unknownDoubt" ? UNKNOWN_DOUBT_PROMPT : CAN_DO_PROMPT;
  return say(state, prompt, {
    phase: PHASES.UNSUPPORTED,
    optionsKind: null,
    showTapCards: true,
    missCount: 2,
    reading: null,
    guide: null,
  });
}

function routeFreeText(state, text) {
  const request = detectRequest(text);

  if (request.kind === "greeting") {
    return say(state, GREETING_PROMPT, {
      phase: PHASES.GREET,
      optionsKind: null,
      showTapCards: state.showTapCards,
      missCount: 0,
    });
  }

  if (request.kind === "scheme") return startSchemeIntent(state, request, text);

  if (request.kind === "document") {
    return startDocumentIntent(state, request.doc?.id, state.reading ? { reading: state.reading } : null);
  }

  if (request.kind === "documentPick") return enterDocumentPick(state);

  if (request.kind === "faq") return enterFaq(state, request.faq.id);

  if (request.kind === "doubtTopics") return enterFaqTopics(state);

  if (request.kind === "unknownDoubt") return markUnsupported(state, "unknownDoubt");

  return markUnsupported(state, "unknown");
}

/* -------------------------------------------------------------------------- */
/* Reducer                                                                    */
/* -------------------------------------------------------------------------- */

export function conversationReducer(state, action) {
  switch (action.type) {
    case "RESET": {
      return say(createConversation(state.profile), P("Fresh start. What do you need?", "नई शुरुआत। आपको क्या चाहिए?"), {
        phase: PHASES.GREET,
        showTapCards: true,
      });
    }

    case "CLEAR_ALL":
      return createConversation(null);

    case "FAQ_TOPICS":
      return enterFaqTopics(state);

    case "PICK_FAQ":
      return enterFaq(state, action.id);

    case "PICK_DOCUMENT":
      return openDocumentGuide(state, action.id, state.returnTo);

    case "OPEN_DOC":
      return openDocumentGuide(
        state,
        action.id,
        state.reading ? { reading: { ...state.reading, items: [...state.reading.items] } } : null
      );

    case "OPEN_DOC_FROM_READING": {
      const docId = action.id || firstMissingDocId(state);
      if (!docId) return state;
      return openDocumentGuide(
        state,
        docId,
        state.reading ? { reading: { ...state.reading, items: [...state.reading.items] } } : null
      );
    }

    case "CHOOSE_SCHEME":
      return openScheme(state, action.id);

    case "CHANGE_ANSWERS": {
      const reset = {
        ...state,
        profile: EMPTY_PROFILE(),
        results: null,
        offeredSchemeId: null,
        reading: null,
        guide: null,
        pendingSchemeId: null,
        returnTo: null,
      };
      const queue = [...PROFILE_ORDER];
      return askQuestion({ ...reset, revision: state.revision + 1 }, queue, 0);
    }

    case "START_PROFILE":
      return beginProfile(state);

    case "ANSWER": {
      if (state.phase !== PHASES.PROFILE) return state;
      return answerProfile(state, action.key, action.value);
    }

    case "YES_NO":
      return handleYesNo(state, action.value);

    case "NEXT":
      return handleNext(state);

    case "BACK":
      return handleBack(state);

    case "REPEAT":
      return say(state, state.prompt);

    case "UTTERANCE":
      return handleUtterance(state, action.text || "");

    // Example chips are explicit shortcuts. They are interpreted as a fresh
    // request even when the user is mid-profile, so a failed mic never traps
    // them in the wrong phase.
    case "REQUEST":
      return routeFreeText(state, action.text || "");

    default:
      return state;
  }
}

/* -------------------------------------------------------------------------- */
/* Phase handlers                                                             */
/* -------------------------------------------------------------------------- */

function handleYesNo(state, value) {
  const yes = value === "yes";
  if (state.phase === PHASES.INTENT_CONFIRM) {
    if (yes) return beginProfile(state);
    return say(state, P("No problem. What do you need instead?", "कोई बात नहीं। आपको क्या चाहिए?"), {
      phase: PHASES.GREET,
      optionsKind: null,
      showTapCards: true,
      pendingSchemeId: null,
      missCount: 0,
    });
  }

  if (state.phase === PHASES.DOC_GUIDE) {
    if (yes) return guideNext(state);
    return leaveGuide(state);
  }

  if (state.phase === PHASES.RESULTS) {
    if (yes && state.offeredSchemeId) return openScheme(state, state.offeredSchemeId);
    return say(state, resultsPrompt(state), {
      phase: PHASES.RESULTS,
      optionsKind: null,
    });
  }

  if (state.phase === PHASES.READING) {
    if (yes) return setReadingIndex(state, (state.reading?.index || 0) + 1);
    return say(state, P("Okay. Your papers are in Mere Kaagaz.", "ठीक है। आपके कागज़ 'मेरे कागज़' में हैं।"), {
      phase: PHASES.READING,
      optionsKind: null,
    });
  }

  return state;
}

function handleNext(state) {
  if (state.phase === PHASES.PROFILE) return profileSkip(state);
  if (state.phase === PHASES.READING) {
    return setReadingIndex(state, (state.reading?.index || 0) + 1);
  }
  if (state.phase === PHASES.DOC_GUIDE) {
    if (state.guide?.stage === "need") return guideNext(state);
    const doc = documentsById[state.guide?.docId];
    if (doc && state.guide?.stepIndex >= doc.steps.length) return leaveGuide(state);
    return guideNext(state);
  }
  if (state.phase === PHASES.FAQ) return enterFaqTopics(state);
  if (state.phase === PHASES.RESULTS) {
    return say(state, resultsPrompt(state), { phase: PHASES.RESULTS, optionsKind: null });
  }
  if (state.phase === PHASES.UNSUPPORTED || state.phase === PHASES.GREET) {
    return say(state, GREETING_PROMPT, {
      phase: PHASES.GREET,
      optionsKind: null,
      showTapCards: true,
    });
  }
  return say(state, state.prompt);
}

function handleBack(state) {
  if (state.phase === PHASES.PROFILE) return profileBack(state);
  if (state.phase === PHASES.READING) {
    return setReadingIndex(state, (state.reading?.index || 0) - 1);
  }
  if (state.phase === PHASES.DOC_GUIDE) return guideBack(state);
  if (state.phase === PHASES.FAQ) return enterFaqTopics(state);
  if (state.phase === PHASES.RESULTS) {
    // Going back from results revisits the last profile question, so it can be
    // corrected without starting the whole conversation again.
    const profile = { ...state.profile };
    let lastKey = null;
    for (const key of PROFILE_ORDER) {
      if (isAnswered(profile, key)) lastKey = key;
    }
    if (lastKey) {
      profile[lastKey] = null;
      if (lastKey === "age") {
        profile.age = null;
        profile.ageRange = null;
      }
    }
    const position = lastKey ? PROFILE_ORDER.indexOf(lastKey) : 0;
    return askQuestion({ ...state, profile }, [...PROFILE_ORDER], position);
  }
  if (state.phase === PHASES.INTENT_CONFIRM) {
    return say(state, GREETING_PROMPT, {
      phase: PHASES.GREET,
      optionsKind: null,
      showTapCards: false,
      pendingSchemeId: null,
    });
  }
  return say(state, GREETING_PROMPT, { phase: PHASES.GREET, optionsKind: null });
}

function handleUtterance(state, rawText) {
  const text = String(rawText || "").trim();
  if (!text) return state;
  const command = parseCommand(text);

  // "show papers" is handled by the UI so the tab can change. Stop is too.
  if (command === "stop" || command === "papers") return state;

  if (command === "repeat") return say(state, state.prompt);
  if (command === "back") return handleBack(state);
  if (command === "next") {
    // In a confirmation, "next" is a friendly way to agree.
    if (state.phase === PHASES.INTENT_CONFIRM || state.phase === PHASES.RESULTS) {
      if (state.phase === PHASES.INTENT_CONFIRM) return beginProfile(state);
      if (state.offeredSchemeId) return openScheme(state, state.offeredSchemeId);
    }
    return handleNext(state);
  }

  // Dialogue-specific yes/no handling.
  if (
    state.phase === PHASES.INTENT_CONFIRM ||
    state.phase === PHASES.DOC_GUIDE ||
    state.phase === PHASES.RESULTS ||
    state.phase === PHASES.READING
  ) {
    const yesNo = parseYesNo(text);
    // Only treat clear yes/no as an answer. In results, a scheme name wins.
    if (yesNo) {
      if (state.phase === PHASES.RESULTS) {
        const schemeMatch = findSchemeMatches(text, schemes).best;
        if (!schemeMatch) return handleYesNo(state, yesNo);
      } else {
        return handleYesNo(state, yesNo);
      }
    }
  }

  if (state.phase === PHASES.GREET) return routeFreeText(state, text);

  if (state.phase === PHASES.INTENT_CONFIRM) {
    if (onlyGreeting(text)) {
      return say(state, state.prompt, { phase: PHASES.INTENT_CONFIRM });
    }
    // A new request replaces the pending one.
    const request = detectRequest(text);
    if (request.kind !== "unknown" && request.kind !== "greeting") {
      return routeFreeText(state, text);
    }
    const miss = nextMiss(state);
    return say(
      state,
      miss.missCount >= 2
        ? P("Tap yes or no below.", "नीचे हाँ या नहीं चुनें।")
        : P("Please say yes or no.", "कृपया हाँ या नहीं कहें।"),
      { ...miss, phase: PHASES.INTENT_CONFIRM, optionsKind: "yesno" }
    );
  }

  if (state.phase === PHASES.PROFILE) {
    const interpreted = interpretProfileAnswer(state, text);
    if (interpreted) {
      return answerProfile(
        state,
        state.questionKey,
        interpreted.value
      );
    }
    const miss = nextMiss(state);
    if (miss.missCount >= 2) return reReadProfileOptions({ ...state, ...miss });
    return say(state, PROFILE_QUESTIONS[state.questionKey]?.prompt || UNCLEAR_PROMPT, {
      ...miss,
      phase: PHASES.PROFILE,
      optionsKind: "profile",
    });
  }

  if (state.phase === PHASES.RESULTS) {
    const schemeMatch = findSchemeMatches(text, schemes).best;
    if (schemeMatch) return openScheme(state, schemeMatch.id);
    const request = detectRequest(text);
    if (request.kind === "document") return startDocumentIntent(state, request.doc?.id);
    if (request.kind === "faq") return enterFaq(state, request.faq.id);
    if (request.kind === "documentPick") return enterDocumentPick(state);
    if (command === "yes" && state.offeredSchemeId) return openScheme(state, state.offeredSchemeId);
    const miss = nextMiss(state);
    return say(
      state,
      miss.missCount >= 2
        ? P("Tap a scheme below, or change your answers.", "नीचे योजना चुनें या उत्तर बदलें।")
        : P("Say a scheme name, or yes for the top one.", "योजना का नाम कहें, या सबसे उपयुक्त के लिए हाँ कहें।"),
      { ...miss, phase: PHASES.RESULTS, optionsKind: null }
    );
  }

  if (state.phase === PHASES.READING) {
    const docMatches = findDocumentMatches(text, documents);
    const wantsHowTo =
      countKeywordHits(text, ["how", "kaise", "कैसे", "missing", "गुम", "नहीं मिल", "nahi mil"]) > 0 ||
      matchesKeyword(text, "how do i get it");
    if (docMatches.length && (wantsHowTo || countKeywordHits(text, DOCUMENT_ACTION_WORDS))) {
      return openDocumentGuide(
        state,
        docMatches[0].doc.id,
        { reading: { ...state.reading, items: [...state.reading.items] } }
      );
    }
    if (wantsHowTo || matchesKeyword(text, "document")) {
      const docId = firstMissingDocId(state);
      if (docId) {
        return openDocumentGuide(state, docId, {
          reading: { ...state.reading, items: [...state.reading.items] },
        });
      }
    }
    const miss = nextMiss(state);
    return say(
      state,
      miss.missCount >= 2
        ? P("Tap next, back or a document guide.", "अगला, पीछे या दस्तावेज़ गाइड चुनें।")
        : P("Say next or back. Ask how to get a document too.", "अगला या पीछे कहें। दस्तावेज़ कैसे मिले, पूछ सकते हैं।"),
      { ...miss, phase: PHASES.READING, optionsKind: null }
    );
  }

  if (state.phase === PHASES.DOC_GUIDE) {
    const docMatches = findDocumentMatches(text, documents);
    if (docMatches.length) {
      return openDocumentGuide(state, docMatches[0].doc.id, state.returnTo);
    }
    const yesNo = parseYesNo(text);
    if (yesNo) return handleYesNo(state, yesNo);
    if (state.guide?.stage === "need") {
      return guideNext(state);
    }
    const miss = nextMiss(state);
    return say(
      state,
      miss.missCount >= 2
        ? P("Tap next or back for the guide.", "गाइड के लिए अगला या पीछे चुनें।")
        : P("Say next for the following step, or back.", "अगले चरण के लिए अगला कहें, या पीछे कहें।"),
      { ...miss, phase: PHASES.DOC_GUIDE, optionsKind: null }
    );
  }

  if (state.phase === PHASES.DOC_PICK) {
    const docMatches = findDocumentMatches(text, documents);
    if (docMatches.length) return openDocumentGuide(state, docMatches[0].doc.id);
    const miss = nextMiss(state);
    return say(
      state,
      miss.missCount >= 2
        ? enterDocumentPick(state).prompt
        : P("Please choose Aadhaar, PAN, Voter ID, driving licence or income certificate.", "आधार, पैन, वोटर आईडी, ड्राइविंग लाइसेंस या आय प्रमाण चुनें।"),
      { ...miss, phase: PHASES.DOC_PICK, optionsKind: "documents" }
    );
  }

  if (state.phase === PHASES.FAQ_TOPICS) {
    const faqMatches = findFaqMatches(text, faqs);
    if (faqMatches.length) return enterFaq(state, faqMatches[0].faq.id);
    const request = detectRequest(text);
    if (request.kind === "scheme") return routeFreeText(state, text);
    if (request.kind === "document") return startDocumentIntent(state, request.doc?.id);
    const miss = nextMiss(state);
    return say(
      state,
      miss.missCount >= 2
        ? P("Tap a common question below.", "नीचे आम सवाल चुनें।")
        : P("Please choose a question, or say it in your words.", "सवाल चुनें या अपने शब्दों में कहें।"),
      { ...miss, phase: PHASES.FAQ_TOPICS, optionsKind: "faqs" }
    );
  }

  if (state.phase === PHASES.FAQ) {
    const faqMatches = findFaqMatches(text, faqs);
    if (faqMatches.length) return enterFaq(state, faqMatches[0].faq.id);
    const request = detectRequest(text);
    if (request.kind === "scheme") return routeFreeText(state, text);
    if (request.kind === "document") return startDocumentIntent(state, request.doc?.id);
    if (request.kind === "faq") return enterFaq(state, request.faq.id);
    if (onlyGreeting(text)) return enterFaqTopics(state);
    if (countKeywordHits(text, QUESTION_WORDS) > 0 || request.kind === "unknownDoubt") {
      return markUnsupported(state, "unknownDoubt");
    }
    return markUnsupported(state, "unknown");
  }

  if (state.phase === PHASES.UNSUPPORTED) {
    const request = detectRequest(text);
    if (request.kind !== "unknown" && request.kind !== "unknownDoubt" && request.kind !== "greeting") {
      return routeFreeText(state, text);
    }
    const miss = nextMiss(state);
    return say(
      state,
      miss.missCount >= 2 ? TAP_INSTEAD_PROMPT : CAN_DO_PROMPT,
      { ...miss, phase: PHASES.UNSUPPORTED, showTapCards: true }
    );
  }

  return routeFreeText(state, text);
}

/* -------------------------------------------------------------------------- */
/* Selectors for the UI                                                       */
/* -------------------------------------------------------------------------- */

export function getReadingView(state, lang) {
  if (!state.reading) return null;
  const scheme = schemeById[state.reading.schemeId];
  const view = readingIndexText(state.reading, state.reading.index, lang);
  const total = state.reading.items.length;
  return {
    scheme,
    view,
    index: state.reading.index,
    total,
    complete: state.reading.index >= total,
    docCount: scheme?.docIds?.length || 0,
  };
}

export function getGuideView(state, lang) {
  if (!state.guide) return null;
  const doc = documentsById[state.guide.docId];
  if (!doc) return null;
  return {
    doc,
    stage: state.guide.stage,
    stepIndex: state.guide.stepIndex,
    atStart: state.guide.stage === "need",
    atEnd: state.guide.stepIndex >= doc.steps.length,
  };
}

export function getResultsCounts(state) {
  return state.results ? countResults(state.results) : { eligible: 0, check: 0, notMatching: 0 };
}

export function getProfileSummary(state, lang) {
  return describeProfile(state.profile, lang);
}

export function getProfileChips(state, lang) {
  const chips = [];
  const p = state.profile;
  if (p.occupation) chips.push(optionLabel("occupation", p.occupation, lang));
  if (p.age != null) chips.push(lang === "hi" ? `${p.age} वर्ष` : `${p.age} years`);
  else if (p.ageRange) chips.push(ageRangeLabel(p.ageRange, lang));
  if (p.income) chips.push(optionLabel("income", p.income, lang));
  if (p.gender) chips.push(optionLabel("gender", p.gender, lang));
  if (p.category) chips.push(optionLabel("category", p.category, lang));
  return chips;
}

export function getQuestionView(state, lang) {
  if (state.phase !== PHASES.PROFILE || !state.questionKey) return null;
  const question = PROFILE_QUESTIONS[state.questionKey];
  if (!question) return null;
  const group = question.group;
  const options = OPTION_GROUPS[group] || [];
  const current = state.profile[state.questionKey];
  return {
    key: state.questionKey,
    prompt: question.prompt,
    options,
    selectedId:
      state.questionKey === "age"
        ? state.profile.age != null
          ? null
          : AGE_GROUPS.find(
              (item) =>
                Array.isArray(state.profile.ageRange) &&
                item.min === state.profile.ageRange[0] &&
                item.max === state.profile.ageRange[1]
            )?.id || null
        : current,
    progressLabel:
      lang === "hi"
        ? `प्रश्न ${state.questionPos + 1} / ${state.questionQueue.length}`
        : `Question ${state.questionPos + 1} of ${state.questionQueue.length}`,
    skipLabel: lang === "hi" ? "छोड़ें" : "Skip",
  };
}

export { EMPTY_PROFILE, nextMiss, readGroupAloud };
