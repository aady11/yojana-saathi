// @ts-nocheck
/**
 * App.tsx — Yojana Saathi
 *
 * Client-only. No server, no API key, no login, no Gemini. All scheme data is
 * local sample data. The app is a thin UI shell around a pure conversation
 * reducer (src/conversation.js) and a Web Speech adapter (src/voice.js).
 */

import { useEffect, useReducer, useRef, useState } from "react";
import { Header, LanguageGate, TabBar } from "./components/Chrome.jsx";
import BoloScreen from "./components/BoloScreen.jsx";
import PapersScreen from "./components/PapersScreen.jsx";
import SafeLinkScreen from "./components/SafeLinkScreen.jsx";
import { DocSheet, MenuSheet } from "./components/Sheets.jsx";
import { useVoice } from "./useVoice.js";
import { limitWords, parseCommand, parseYesNo } from "./voice.js";
import { PROFILE_ORDER } from "./lexicon.js";
import { getCopy } from "./i18n.js";
import {
  deleteAllYojanaData,
  loadChosenScheme,
  loadLanguage,
  loadProfile,
  loadTickedDocs,
  saveChosenScheme,
  saveLanguage,
  saveProfile,
  saveTickedDocs,
} from "./storage.js";
import {
  createConversation,
  conversationReducer,
  documentsById,
  isAnswered,
  schemeById,
} from "./conversation.js";

export default function App() {
  /* ------------------------------- state -------------------------------- */

  const [lang, setLang] = useState<string | null>(() => loadLanguage());
  const [conv, dispatch] = useReducer(conversationReducer, null, () =>
    createConversation(loadProfile())
  );
  const [tab, setTab] = useState("bolo");
  const [chosenId, setChosenId] = useState<string | null>(() => {
    const stored = loadChosenScheme();
    return stored && schemeById[stored] ? stored : null;
  });
  const [ticked, setTicked] = useState(() => loadTickedDocs());
  const [menuOpen, setMenuOpen] = useState(false);
  const [sheetDocId, setSheetDocId] = useState<string | null>(null);
  const [started, setStarted] = useState(false);
  const [lastHeard, setLastHeard] = useState("");
  const [retryKind, setRetryKind] = useState<string | null>(null);
  const [confirmCandidate, setConfirmCandidate] = useState<string | null>(null);

  /* -------------------------------- refs -------------------------------- */

  const langRef = useRef(lang || "en");
  langRef.current = lang || "en";
  const convRef = useRef(conv);
  convRef.current = conv;
  const tabRef = useRef(tab);
  tabRef.current = tab;
  const confirmRef = useRef(confirmCandidate);
  confirmRef.current = confirmCandidate;
  const startedRef = useRef(started);
  startedRef.current = started;
  const lastSpokenRef = useRef(0);
  const handlersRef = useRef<any>({});

  /* -------------------------------- voice ------------------------------- */

  const voice = useVoice({
    lang: lang || "en",
    onFinal: (info) => handlersRef.current.onFinal?.(info),
    onSilence: () => handlersRef.current.onSilence?.(),
    onError: (type) => handlersRef.current.onError?.(type),
    onNoVoice: () => {},
  });

  const copy = getCopy(lang || "en");

  /* ------------------------------ handlers ------------------------------ */

  const interruptVoice = () => {
    voice.cancelSpeech();
    voice.stop();
  };

  /**
   * Turn any tap-or-typed sentence into a conversation turn. The pure reducer
   * decides what happens; speech happens in the effect below.
   */
  const runText = (text: string) => {
    if (!text || !String(text).trim()) return;
    interruptVoice();
    setStarted(true);
    startedRef.current = true;
    setLastHeard(String(text).trim());
    setConfirmCandidate(null);
    setRetryKind(null);
    dispatch({ type: "UTTERANCE", text: String(text).trim() });
  };

  const runAction = (action: any) => {
    if (!action) return;
    interruptVoice();
    setStarted(true);
    startedRef.current = true;
    setConfirmCandidate(null);
    setRetryKind(null);
    dispatch(action);
  };

  const handleFinal = ({ text, confidence }: { text: string; confidence: number }) => {
    const spoken = String(text || "").trim();
    if (!spoken) return;
    setLastHeard(spoken);

    // Global barge-in and navigation commands work even during recovery.
    const command = parseCommand(spoken);
    if (command === "stop") {
      interruptVoice();
      return;
    }
    if (command === "papers") {
      interruptVoice();
      lastSpokenRef.current = convRef.current.revision;
      setTab("papers");
      setMenuOpen(false);
      setSheetDocId(null);
      return;
    }

    // If we asked "Did you say this?", interpret a yes/no next.
    if (confirmRef.current) {
      const answer = parseYesNo(spoken);
      if (answer === "yes") {
        const candidate = confirmRef.current;
        runText(candidate);
        return;
      }
      if (answer === "no") {
        setConfirmCandidate(null);
        setRetryKind("confirmNo");
        return;
      }
      // A corrected sentence replaces the previous candidate.
      setConfirmCandidate(spoken);
      return;
    }

    // Recognition is uncertain: ask instead of silently guessing.
    if (confidence > 0 && confidence < 0.6) {
      setRetryKind(null);
      setConfirmCandidate(spoken);
      return;
    }

    runText(spoken);
  };

  const handleSilence = () => {
    setRetryKind("silence");
  };

  handlersRef.current = {
    onFinal: handleFinal,
    onSilence: handleSilence,
    onError: () => setRetryKind(null),
  };

  /* ------------------------------- effects ------------------------------ */

  // Keep the document language in sync for screen readers and font shaping.
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang || "en";
    }
  }, [lang]);

  // Persist only the four allowed pieces of data.
  useEffect(() => {
    if (!lang) return;
    saveProfile(conv.profile);
  }, [conv.profile, lang]);

  useEffect(() => {
    if (!lang) return;
    saveChosenScheme(chosenId);
  }, [chosenId, lang]);

  useEffect(() => {
    if (!lang) return;
    saveTickedDocs(ticked);
  }, [ticked, lang]);

  // A scheme chosen by voice or by a card becomes the paper in Mere Kaagaz.
  useEffect(() => {
    const id = conv.chosenSchemeId;
    if (!id || !schemeById[id]) return;
    setChosenId((previous: string | null) => (previous === id ? previous : id));
    setTicked((previous: Record<string, string[]>) => {
      if (previous[id]) return previous;
      const next = { ...previous, [id]: [] };
      saveTickedDocs(next);
      return next;
    });
  }, [conv.chosenSchemeId]);

  // Speak each new conversation sentence, then listen again automatically.
  useEffect(() => {
    if (!started || tab !== "bolo" || !lang) return;
    if (conv.revision === 0 || conv.revision === lastSpokenRef.current) return;
    lastSpokenRef.current = conv.revision;
    const sentence = conv.prompt[lang] || conv.prompt.en;
    voice.speak(limitWords(sentence, 19), { autoListen: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conv.revision, started, tab, lang]);

  // Confidence recovery: ask the question and listen for yes/no.
  useEffect(() => {
    if (!confirmCandidate) return;
    const target = langRef.current;
    voice.speak(
      target === "hi"
        ? "क्या आपने यही कहा? हाँ या नहीं।"
        : "Did you say this? Yes or no.",
      { autoListen: true }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [confirmCandidate]);

  // Silence and "say again" retry messages. Silence never loops the microphone.
  useEffect(() => {
    if (!retryKind) return;
    const target = langRef.current;
    const text =
      retryKind === "confirmNo"
        ? target === "hi"
          ? `${copy.sayAgainTitle}। ${copy.sayAgainBody}`
          : `${copy.sayAgainTitle}. ${copy.sayAgainBody}`
        : target === "hi"
          ? `${copy.silenceTitle}। ${copy.silenceBody}`
          : `${copy.silenceTitle}. ${copy.silenceBody}`;
    voice.speak(limitWords(text, 24), { autoListen: retryKind === "confirmNo" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [retryKind]);

  // Once listening starts, the retry notice has served its purpose.
  useEffect(() => {
    if (voice.listening && retryKind) setRetryKind(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voice.listening]);

  /* ------------------------------ UI actions ---------------------------- */

  const chooseLanguage = (code: string) => {
    if (code !== "hi" && code !== "en") return;
    const firstChoice = !lang;
    setLang(code);
    langRef.current = code;
    saveLanguage(code);
    setConfirmCandidate(null);
    setRetryKind(null);
    lastSpokenRef.current = convRef.current.revision;
    if (firstChoice) {
      setStarted(false);
      startedRef.current = false;
    }
  };

  const changeTab = (next: string) => {
    if (next === tab) return;
    interruptVoice();
    lastSpokenRef.current = convRef.current.revision;
    setTab(next);
    setMenuOpen(false);
    setSheetDocId(null);
  };

  const handleMicPress = () => {
    // Tapping the mic while speaking stops it at once (never restarts listening).
    if (voice.speaking) {
      voice.cancelSpeech();
      return;
    }
    if (voice.listening) {
      voice.stop();
      return;
    }

    const wasStarted = startedRef.current;
    setStarted(true);
    startedRef.current = true;
    setRetryKind(null);

    if (!wasStarted) {
      // Greet first. The engine listens again once the greeting ends.
      if (voice.supportedSynthesis && !voice.noVoice) {
        voice.speak(limitWords(conv.prompt[lang || "en"] || conv.prompt.en, 19), {
          autoListen: true,
        });
      } else {
        // No installed voice: keep the reply as large text and start listening.
        voice.start();
      }
      return;
    }

    voice.start();
  };

  const handleSpeakPrompt = () => {
    setStarted(true);
    startedRef.current = true;
    const sentence = conv.prompt[lang || "en"] || conv.prompt.en;
    voice.speak(limitWords(sentence, 19), { autoListen: true });
  };

  const handleConfirmYes = () => {
    if (confirmCandidate) runText(confirmCandidate);
  };

  const handleConfirmNo = () => {
    setConfirmCandidate(null);
    setRetryKind("confirmNo");
  };

  const handleChooseScheme = (id: string) => {
    if (!schemeById[id]) return;
    interruptVoice();
    setStarted(true);
    startedRef.current = true;
    setChosenId(id);
    saveChosenScheme(id);
    setTicked((previous: Record<string, string[]>) => {
      if (previous[id]) return previous;
      const next = { ...previous, [id]: [] };
      saveTickedDocs(next);
      return next;
    });
    setConfirmCandidate(null);
    setRetryKind(null);
    // A card tap creates the papers and takes the person there immediately.
    lastSpokenRef.current = convRef.current.revision;
    dispatch({ type: "CHOOSE_SCHEME", id });
    setTab("papers");
  };

  const handleToggleDoc = (docId: string) => {
    if (!chosenId) return;
    setTicked((previous: Record<string, string[]>) => {
      const current = previous[chosenId] || [];
      const nextDocs = current.includes(docId)
        ? current.filter((item) => item !== docId)
        : [...current, docId];
      const next = { ...previous, [chosenId]: nextDocs };
      saveTickedDocs(next);
      return next;
    });
  };

  const openGuide = (docId: string) => {
    if (!docId || !documentsById[docId]) return;
    interruptVoice();
    setMenuOpen(false);
    setSheetDocId(docId);
  };

  const openMenu = () => {
    interruptVoice();
    setSheetDocId(null);
    setMenuOpen(true);
  };

  const handleDeleteAll = () => {
    deleteAllYojanaData();
    interruptVoice();
    dispatch({ type: "CLEAR_ALL" });
    setLang(null);
    langRef.current = "en";
    setTab("bolo");
    setStarted(false);
    startedRef.current = false;
    setLastHeard("");
    setRetryKind(null);
    setConfirmCandidate(null);
    setMenuOpen(false);
    setSheetDocId(null);
    setChosenId(null);
    setTicked({});
    lastSpokenRef.current = 0;
  };

  const tickedForChosen = chosenId ? ticked[chosenId] || [] : [];
  const sheetDoc = sheetDocId ? documentsById[sheetDocId] : null;
  const hasSaved =
    Boolean(chosenId) ||
    PROFILE_ORDER.some((key) => isAnswered(conv.profile, key)) ||
    Object.values(ticked).some((list: any) => Array.isArray(list) && list.length > 0);

  /* -------------------------------- render ------------------------------ */

  if (!lang) {
    return (
      <div className="viewport">
        <div className="app">
          <LanguageGate onChoose={chooseLanguage} />
        </div>
      </div>
    );
  }

  return (
    <div className="viewport">
      <div className="app">
        <Header lang={lang} onLanguageChange={chooseLanguage} onOpenMenu={openMenu} />

        <div className="main-scroll" key={tab}>
          {tab === "bolo" ? (
            <BoloScreen
              lang={lang}
              conv={conv}
              voice={voice}
              lastHeard={lastHeard}
              retryKind={retryKind}
              confirmCandidate={confirmCandidate}
              onMicPress={handleMicPress}
              onText={runText}
              onAction={runAction}
              onChooseScheme={handleChooseScheme}
              onSpeakPrompt={handleSpeakPrompt}
              onOpenGuide={openGuide}
              onOpenPapers={() => changeTab("papers")}
              onConfirmYes={handleConfirmYes}
              onConfirmNo={handleConfirmNo}
            />
          ) : null}

          {tab === "papers" ? (
            <PapersScreen
              lang={lang}
              chosenSchemeId={chosenId}
              tickedDocs={tickedForChosen}
              onToggleDoc={handleToggleDoc}
              onOpenDoc={openGuide}
              onShowBolo={() => changeTab("bolo")}
              onListen={(text: string) => voice.speak(text, { autoListen: false })}
            />
          ) : null}

          {tab === "safelink" ? (
            <SafeLinkScreen
              lang={lang}
              onSpeak={(text: string, options: any) => voice.speak(text, options)}
            />
          ) : null}
        </div>

        <TabBar tab={tab} onChange={changeTab} lang={lang} />

        {sheetDoc ? (
          <DocSheet
            doc={sheetDoc}
            lang={lang}
            onClose={() => setSheetDocId(null)}
            onSpeak={(text: string, options: any) => voice.speak(text, options)}
          />
        ) : null}

        {menuOpen ? (
          <MenuSheet
            lang={lang}
            hasSaved={hasSaved}
            onLanguageChange={(code: string) => {
              chooseLanguage(code);
              setMenuOpen(false);
            }}
            onDelete={handleDeleteAll}
            onClose={() => setMenuOpen(false)}
          />
        ) : null}
      </div>
    </div>
  );
}
