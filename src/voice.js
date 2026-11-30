/**
 * voice.js — browser voice utilities and the speech engine.
 *
 * There is no server and no API key here. Everything uses the Web Speech API
 * that may already be installed in the browser:
 *   - SpeechRecognition (webkitSpeechRecognition) for listening
 *   - speechSynthesis for speaking
 *
 * When a browser has neither, the app still works with taps. When a browser
 * blocks the microphone, the engine reports a clear error to the UI.
 */

import { LANG_CODE } from "./lexicon.js";

const RecognitionAPI =
  typeof window !== "undefined"
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null;

export function hasRecognition() {
  return Boolean(RecognitionAPI);
}

export function hasSynthesis() {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof window.SpeechSynthesisUtterance === "function"
  );
}

/* -------------------------------------------------------------------------- */
/* Text utilities                                                             */
/* -------------------------------------------------------------------------- */

const DEVANAGARI_DIGITS = "०१२३४५६७८९";

export function normaliseText(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[०-९]/g, (digit) => String(DEVANAGARI_DIGITS.indexOf(digit)))
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function wordCount(text) {
  const clean = String(text || "").trim();
  if (!clean) return 0;
  return clean.split(/\s+/).length;
}

/** Keep a spoken reply short without cutting a word in half. */
export function limitWords(text, max = 19) {
  const clean = String(text || "").trim();
  if (!clean) return "";
  const words = clean.split(/\s+/);
  if (words.length <= max) return clean;
  return `${words.slice(0, max).join(" ").replace(/[,;:.\-–—]$/, "")}…`;
}

/** Safe word/phrase match that does not treat "sc" as part of "scholarship". */
export function matchesKeyword(haystack, keyword) {
  const text = normaliseText(haystack);
  const needle = normaliseText(keyword);
  if (!text || !needle) return false;
  if (/^[a-z0-9]{1,4}$/.test(needle)) {
    return new RegExp(`(^|[^a-z0-9])${needle}($|[^a-z0-9])`, "i").test(text);
  }
  return text.includes(needle);
}

export function countKeywordHits(text, keywords = []) {
  return keywords.reduce((total, keyword) => total + (matchesKeyword(text, keyword) ? 1 : 0), 0);
}

/* -------------------------------------------------------------------------- */
/* Commands and intent words — Devanagari, Roman and English                  */
/* -------------------------------------------------------------------------- */

export const COMMAND_WORDS = {
  yes: [
    "yes",
    "yeah",
    "yep",
    "ok",
    "okay",
    "sure",
    "haan",
    "han",
    "ha",
    "ji haan",
    "bilkul",
    "zaroor",
    "theek hai",
    "thik hai",
    "sahi",
    "karo",
    "kar do",
    "हाँ",
    "हां",
    "जी हाँ",
    "जी हां",
    "ठीक है",
    "सही",
    "बिलकुल",
    "ज़रूर",
    "करो",
    "कर दो",
    "चलो",
  ],
  no: [
    "no",
    "nope",
    "nahi",
    "nahin",
    "na",
    "not now",
    "cancel",
    "नहीं",
    "नही",
    "रहने दें",
    "नहीं चाहिए",
    "कैंसिल",
  ],
  next: [
    "next",
    "aage",
    "agla",
    "aagla",
    "aage badho",
    "continue",
    "proceed",
    "अगला",
    "अगली",
    "आगे",
    "आगे बढ़ें",
    "आगे चलें",
  ],
  back: [
    "back",
    "peeche",
    "piche",
    "wapas",
    "pichla",
    "previous",
    "पीछे",
    "पिछला",
    "वापस",
    "पीछे जाएँ",
  ],
  repeat: [
    "repeat",
    "dobara",
    "dubara",
    "phir se",
    "phirse",
    "again",
    "sunao",
    "दोबारा",
    "फिर से",
    "दोहराएँ",
    "दोहराओ",
    "सुनाओ",
    "फिर बोलो",
  ],
  papers: [
    "show papers",
    "show my papers",
    "my papers",
    "mere papers",
    "mere kaagaz",
    "mera kaagaz",
    "kaagaz dikhao",
    "kagaz dikhao",
    "papers dikhao",
    "papers kholo",
    "मेरे कागज़",
    "मेरे कागज",
    "कागज़ दिखाओ",
    "कागज दिखाओ",
    "कागज़ खोलो",
    "मेरे दस्तावेज़",
  ],
  stop: [
    "stop",
    "ruko",
    "ruk jao",
    "bas",
    "quiet",
    "chup",
    "shut up",
    "band karo",
    "रुको",
    "रुक जाओ",
    "बस",
    "चुप",
    "बंद करो",
    "शांत",
  ],
};

/** Scheme-search words, including Devanagari and Roman spellings. */
export const SCHEME_WORDS = [
  "scheme",
  "schemes",
  "yojana",
  "yojna",
  "government help",
  "sarkari sahayata",
  "form",
  "apply",
  "application",
  "eligible",
  "eligibility",
  "benefit",
  "paisa",
  "money",
  "scholarship",
  "chhatravriti",
  "chatravriti",
  "pension",
  "penshan",
  "bima",
  "loan",
  "rin",
  "karja",
  "kharja",
  "योजना",
  "योजनाएँ",
  "सरकारी मदद",
  "फ़ॉर्म",
  "फॉर्म",
  "आवेदन",
  "पात्रता",
  "लाभ",
  "पैसा",
  "छात्रवृत्ति",
  "पेंशन",
  "बीमा",
  "ऋण",
  "सरकारी योजना",
];

/** Words that tell us the person wants to create a paper, not ask a FAQ. */
export const DOCUMENT_ACTION_WORDS = [
  "make",
  "create",
  "apply for",
  "get",
  "need",
  "want",
  "new",
  "banwana",
  "banana",
  "banwane",
  "chahiye",
  "kaise bane",
  "kaise banega",
  "kaise milta",
  "kahan se",
  "kahan milega",
  "बनवाना",
  "बनवानी",
  "बनवाने",
  "बनाना",
  "बनानी",
  "चाहिए",
  "कैसे बनाएँ",
  "कैसे बनवाएँ",
  "कैसे बनेगा",
  "कहाँ से",
  "कहाँ मिलेगा",
];

export const QUESTION_WORDS = [
  "how",
  "what",
  "when",
  "where",
  "why",
  "who",
  "?",
  "kya",
  "kaise",
  "kaun",
  "kab",
  "kyu",
  "kyun",
  "kahan",
  "क्या",
  "कैसे",
  "कौन",
  "कब",
  "क्यों",
  "कहाँ",
  "?",
];

/** A meta-question ("I have a doubt") should open the FAQ choices. */
export const DOUBT_WORDS = [
  "question",
  "doubt",
  "sawal",
  "sawaal",
  "poochna",
  "pooch",
  "puchhna",
  "सवाल",
  "प्रश्न",
  "शंका",
  "संदेह",
  "पूछना",
  "पूछ",
];

export const DOCUMENT_ALIASES = {
  aadhaar: [
    "aadhaar",
    "aadhar",
    "आधार",
    "aadhaar card",
    "aadhar card",
    "आधार कार्ड",
    "uid",
  ],
  pan: ["pan", "pan card", "पैन", "पैन कार्ड", "permanent account number"],
  voterId: ["voter", "voter id", "voter card", "vote", "वोटर", "मतदाता", "मतदाता पहचान"],
  drivingLicence: [
    "driving licence",
    "driving license",
    "dl",
    "learner licence",
    "लाइसेंस",
    "ड्राइविंग लाइसेंस",
    "डीएल",
  ],
  incomeCertificate: [
    "income certificate",
    "aay praman",
    "aay praman patra",
    "आय प्रमाण",
    "आय प्रमाण पत्र",
    "income proof",
  ],
};

/**
 * Find commands in a sentence. Priority matters: "no, show papers" should do
 * the explicit navigation action, not the short "no".
 */
export function parseCommand(text) {
  const order = ["stop", "papers", "repeat", "next", "back", "yes", "no"];
  for (const command of order) {
    if (countKeywordHits(text, COMMAND_WORDS[command]) > 0) return command;
  }
  return null;
}

/** Return one of yes/no specifically, used by confirmations. */
export function parseYesNo(text) {
  if (countKeywordHits(text, COMMAND_WORDS.yes) > 0) return "yes";
  if (countKeywordHits(text, COMMAND_WORDS.no) > 0) return "no";
  return null;
}

/**
 * Find the best scheme name in a sentence. Ties (for example the generic word
 * "scholarship") are intentionally returned as ties so the UI does not silently
 * guess the wrong scheme.
 */
export function findSchemeMatches(text, schemes = []) {
  const scored = schemes
    .map((scheme) => {
      const words = [
        ...(scheme.keywords?.en || []),
        ...(scheme.keywords?.hi || []),
        ...(scheme.keywords?.roman || []),
        scheme.name?.en || "",
        scheme.name?.hi || "",
      ];
      let score = 0;
      for (const word of words) {
        if (matchesKeyword(text, word)) {
          score += normaliseText(word).includes(" ") ? 2 : 1;
        }
      }
      return { scheme, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);
  if (!scored.length) return { best: null, matches: [] };
  const topScore = scored[0].score;
  const top = scored.filter((item) => item.score === topScore);
  return { best: top.length === 1 ? top[0].scheme : null, matches: scored };
}

/** Match a FAQ by keyword score; returns null when nothing meaningful matches. */
export function findFaqMatches(text, faqs = []) {
  const scored = faqs
    .map((faq) => {
      const words = [
        ...(faq.keywords?.en || []),
        ...(faq.keywords?.hi || []),
        ...(faq.keywords?.roman || []),
        faq.question?.en || "",
        faq.question?.hi || "",
      ];
      let score = 0;
      for (const word of words) {
        if (matchesKeyword(text, word)) score += normaliseText(word).includes(" ") ? 2 : 1;
      }
      return { faq, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored;
}

/** Find a document by loose aliases or by its own bilingual name. */
export function findDocumentMatches(text, documents = []) {
  return documents
    .map((doc) => {
      const aliases = DOCUMENT_ALIASES[doc.id] || [];
      const words = [...aliases, doc.name?.en || "", doc.name?.hi || ""];
      let score = 0;
      for (const word of words) {
        if (matchesKeyword(text, word)) score += 1;
      }
      return { doc, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);
}

/* -------------------------------------------------------------------------- */
/* Speech engine                                                              */
/* -------------------------------------------------------------------------- */

const noop = () => {};

/**
 * Create a speech engine. `getLang` returns "hi-IN" or "en-IN".
 *
 * The engine has a small explicit state machine:
 *
 *        idle ──start──▶ listening ──final──▶ thinking
 *         ▲                 │                    │
 *         │              silence                  │
 *         │                 ▼                    ▼
 *        idle ◀──stop──── retry             speaking
 *         ▲                                      │
 *         └──────────── onend / cancel ◀─────────┘
 *
 * Recognition is always stopped before synthesis, so the app never listens to
 * its own voice. After a reply ends, listening resumes when autoListen is true.
 */
export function createVoiceEngine({
  getLang = () => "hi-IN",
  getRate = () => 0.85,
  onInterim = noop,
  onListeningChange = noop,
  onSpeakingChange = noop,
  onFinal = noop,
  onSilence = noop,
  onError = noop,
  onNoVoice = noop,
} = {}) {
  const synth = hasSynthesis() ? window.speechSynthesis : null;

  let recognizer = null;
  let attempt = 0;
  let speechGeneration = 0;
  let listening = false;
  let speaking = false;
  let autoListen = false;
  let blocked = false;
  let disposed = false;
  let interimText = "";
  let finalHandled = false;
  let silenceReported = false;
  let voices = [];
  let silenceTimer = null;
  let restartTimer = null;
  let safetyTimer = null;
  let voiceCheckTimer = null;

  function clearTimer(timer) {
    if (timer) clearTimeout(timer);
    return null;
  }

  function loadVoices() {
    if (!synth) return [];
    try {
      voices = synth.getVoices() || [];
    } catch {
      voices = [];
    }
    if (voices.length > 0) onNoVoice(false);
    return voices;
  }

  function chooseVoice(langCode) {
    if (!voices.length) return null;
    const target = String(langCode || "").toLowerCase();
    const base = target.split("-")[0];
    const normalised = (value) => String(value || "").replace("_", "-").toLowerCase();
    return (
      voices.find((voice) => normalised(voice.lang) === target) ||
      voices.find((voice) => normalised(voice.lang).startsWith(`${base}-`)) ||
      voices.find((voice) => normalised(voice.lang) === "en-in") ||
      voices.find((voice) => voice.default) ||
      null
    );
  }

  function setListening(next) {
    if (listening === next) return;
    listening = next;
    onListeningChange(next);
  }

  function setSpeaking(next) {
    if (speaking === next) return;
    speaking = next;
    onSpeakingChange(next);
  }

  function clearRecognitionTimers() {
    silenceTimer = clearTimer(silenceTimer);
    restartTimer = clearTimer(restartTimer);
  }

  /**
   * Stop recognition immediately. The attempt counter is bumped so late events
   * from an old recogniser can never leak into a new conversation turn.
   */
  function haltRecognition() {
    attempt += 1;
    clearRecognitionTimers();
    const current = recognizer;
    recognizer = null;
    if (current) {
      current.onstart = null;
      current.onresult = null;
      current.onerror = null;
      current.onend = null;
      try {
        current.abort();
      } catch {
        // Some browsers throw if abort is called before start; safe to ignore.
      }
    }
    setListening(false);
  }

  function reportSilence() {
    if (silenceReported) return;
    silenceReported = true;
    autoListen = false;
    haltRecognition();
    onSilence();
  }

  function armSilenceTimer() {
    silenceTimer = clearTimer(silenceTimer);
    silenceTimer = setTimeout(() => {
      if (!listening) return;
      const pending = interimText.trim();
      if (pending) {
        // The browser heard words but never produced a final result.
        finishWithFinal(pending, 0.5);
      } else {
        reportSilence();
      }
    }, 5000);
  }

  function finishWithFinal(text, confidence) {
    if (finalHandled) return;
    if (!String(text || "").trim()) {
      reportSilence();
      return;
    }
    finalHandled = true;
    autoListen = false;
    haltRecognition();
    const clean = String(text).replace(/\s+/g, " ").trim();
    const numericConfidence = Number(confidence);
    onFinal({
      text: clean,
      confidence: Number.isFinite(numericConfidence) ? numericConfidence : 0,
    });
  }

  function scheduleRestart(delay = 360) {
    restartTimer = clearTimer(restartTimer);
    restartTimer = setTimeout(() => {
      if (disposed || blocked || speaking || !autoListen) return;
      startListening();
    }, delay);
  }

  function isBlockedError(error) {
    return error === "not-allowed" || error === "service-not-allowed";
  }

  function handleRecognitionError(error) {
    setListening(false);
    if (isBlockedError(error)) {
      blocked = true;
      autoListen = false;
      onError("blocked");
      return;
    }
    if (error === "audio-capture") {
      blocked = true;
      autoListen = false;
      onError("no-mic");
      return;
    }
    if (error === "no-speech") {
      if (!interimText.trim()) reportSilence();
      return;
    }
    if (error === "aborted") return;
    if (error === "network") {
      autoListen = false;
      onError("network");
      return;
    }
    autoListen = false;
    onError("unknown");
  }

  function startListening() {
    if (disposed) return;
    if (!RecognitionAPI) {
      onError("unsupported");
      return;
    }
    haltRecognition();
    blocked = false;
    interimText = "";
    finalHandled = false;
    silenceReported = false;
    autoListen = true;

    const currentAttempt = ++attempt;
    let recogniser;
    try {
      recogniser = new RecognitionAPI();
    } catch {
      onError("unsupported");
      return;
    }

    recogniser.lang = getLang();
    recogniser.interimResults = true;
    recogniser.continuous = false;
    recogniser.maxAlternatives = 1;

    recogniser.onstart = () => {
      if (currentAttempt !== attempt) return;
      setListening(true);
      armSilenceTimer();
    };

    recogniser.onresult = (event) => {
      if (currentAttempt !== attempt) return;
      let interim = "";
      let finalText = "";
      let confidence = 0;
      try {
        for (let index = event.resultIndex; index < event.results.length; index += 1) {
          const result = event.results[index];
          const alternative = result[0];
          if (result.isFinal) {
            finalText += `${alternative.transcript} `;
            confidence = Math.max(confidence, Number(alternative.confidence) || 0);
          } else {
            interim += `${alternative.transcript} `;
          }
        }
      } catch {
        // Ignore malformed speech events rather than break the flow.
      }
      if (interim.trim()) {
        interimText = interim.trim();
        onInterim(interimText);
        armSilenceTimer();
      }
      if (finalText.trim()) {
        finishWithFinal(finalText, confidence);
      }
    };

    recogniser.onerror = (event) => {
      if (currentAttempt !== attempt) return;
      handleRecognitionError(event?.error);
    };

    recogniser.onend = () => {
      if (currentAttempt !== attempt) return;
      setListening(false);
      clearRecognitionTimers();
      const pending = interimText.trim();
      recognizer = null;
      if (!finalHandled && pending) {
        finishWithFinal(pending, 0.5);
        return;
      }
      if (!finalHandled && !pending) {
        // No words and the recogniser has ended on its own. Treat it as silence
        // instead of silently restarting forever; the UI offers Retry mic.
        if (autoListen) reportSilence();
        return;
      }
    };

    recognizer = recogniser;
    try {
      recogniser.start();
    } catch (error) {
      recognizer = null;
      if (error?.name === "InvalidStateError") {
        scheduleRestart(500);
        return;
      }
      onError("unknown");
    }
  }

  function stopListening() {
    autoListen = false;
    haltRecognition();
  }

  function cancelSpeech() {
    speechGeneration += 1;
    autoListen = false;
    safetyTimer = clearTimer(safetyTimer);
    if (synth) {
      try {
        synth.cancel();
      } catch {
        // Cancelling an empty queue can throw on some older browsers.
      }
    }
    setSpeaking(false);
  }

  function finishSpeech(generation) {
    if (generation != null && generation !== speechGeneration) return;
    safetyTimer = clearTimer(safetyTimer);
    if (!speaking) return;
    setSpeaking(false);
    if (disposed) return;
    if (autoListen && !blocked) scheduleRestart(380);
  }

  /**
   * Speak a reply. Recognition is halted first. `autoListen: false` is used for
   * Listen buttons and Safe Link results so those never start a conversation.
   */
  function speak(text, { autoListen: shouldAutoListen = true } = {}) {
    if (disposed) return;
    const clean = String(text || "").trim();
    if (!clean) return;
    haltRecognition();
    clearRecognitionTimers();
    autoListen = false;

    if (!synth) {
      onNoVoice(true);
      setSpeaking(false);
      return;
    }

    loadVoices();
    const generation = ++speechGeneration;
    autoListen = Boolean(shouldAutoListen);
    setSpeaking(true);

    try {
      synth.cancel();
      const utterance = new window.SpeechSynthesisUtterance(clean);
      utterance.rate = getRate();
      utterance.pitch = 1;
      utterance.volume = 1;
      const langCode = getLang() || "hi-IN";
      utterance.lang = langCode;
      const voice = chooseVoice(langCode);
      if (voice) utterance.voice = voice;

      utterance.onend = () => {
        if (generation !== speechGeneration) return;
        finishSpeech(generation);
      };

      utterance.onerror = (event) => {
        const type = String(event?.error || "");
        // Chrome fires these when a new utterance or a tap cancels the old one.
        if (type === "interrupted" || type === "canceled" || type === "cancelled") return;
        onNoVoice(true);
        autoListen = false;
        finishSpeech(generation);
      };

      // Some browsers occasionally fail to fire onend. This is a safety net,
      // not a second reply. It is cleared when real speech ends.
      const estimated = Math.min(26000, Math.max(3500, wordCount(clean) * 420));
      safetyTimer = setTimeout(() => {
        if (generation !== speechGeneration) return;
        finishSpeech(generation);
      }, estimated);

      synth.speak(utterance);
    } catch {
      onNoVoice(true);
      autoListen = false;
      setSpeaking(false);
    }
  }

  function dispose() {
    disposed = true;
    autoListen = false;
    haltRecognition();
    cancelSpeech();
    clearRecognitionTimers();
    safetyTimer = clearTimer(safetyTimer);
    voiceCheckTimer = clearTimer(voiceCheckTimer);
    if (synth) {
      try {
        synth.onvoiceschanged = null;
        synth.cancel();
      } catch {
        // No-op during teardown.
      }
    }
  }

  loadVoices();
  if (synth) {
    try {
      synth.onvoiceschanged = loadVoices;
      // A browser with synthesis but no installed voice still shows text.
      voiceCheckTimer = setTimeout(() => {
        loadVoices();
        if (!disposed && voices.length === 0) onNoVoice(true);
      }, 1600);
    } catch {
      onNoVoice(true);
    }
  } else {
    onNoVoice(true);
  }

  return {
    startListening,
    stopListening,
    speak,
    cancelSpeech,
    dispose,
    loadVoices,
    get isListening() {
      return listening;
    },
    get isSpeaking() {
      return speaking;
    },
    get langCode() {
      return LANG_CODE;
    },
  };
}
