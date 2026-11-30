/**
 * useVoice.js — a small React adapter around createVoiceEngine.
 *
 * The engine is created once; callbacks are read through a ref so a re-render
 * never creates a second microphone stream. Language is also a ref, so changing
 * the header language takes effect on the next listen/speak.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { LANG_CODE } from "./lexicon.js";
import { createVoiceEngine, hasRecognition, hasSynthesis } from "./voice.js";

export function useVoice({ lang, onFinal, onSilence, onError, onNoVoice }) {
  const handlersRef = useRef({ onFinal, onSilence, onError, onNoVoice });
  handlersRef.current = { onFinal, onSilence, onError, onNoVoice };

  const langRef = useRef(lang);
  langRef.current = lang;

  const engineRef = useRef(null);
  const [state, setState] = useState({
    listening: false,
    speaking: false,
    interim: "",
    noVoice: !hasSynthesis(),
    micError: null,
    supported: hasRecognition(),
    supportedSynthesis: hasSynthesis(),
  });

  useEffect(() => {
    const engine = createVoiceEngine({
      getLang: () => LANG_CODE[langRef.current] || "hi-IN",
      getRate: () => 0.85,
      onInterim: (text) => {
        setState((previous) => ({ ...previous, interim: text, micError: null }));
      },
      onListeningChange: (listening) => {
        setState((previous) => ({ ...previous, listening }));
      },
      onSpeakingChange: (speaking) => {
        setState((previous) => ({ ...previous, speaking }));
      },
      onFinal: (info) => {
        setState((previous) => ({ ...previous, interim: "" }));
        handlersRef.current.onFinal?.(info);
      },
      onSilence: () => {
        setState((previous) => ({ ...previous, interim: "" }));
        handlersRef.current.onSilence?.();
      },
      onError: (type) => {
        setState((previous) => ({ ...previous, micError: type, listening: false }));
        handlersRef.current.onError?.(type);
      },
      onNoVoice: (missing) => {
        setState((previous) => ({ ...previous, noVoice: Boolean(missing) }));
        handlersRef.current.onNoVoice?.(missing);
      },
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      if (engineRef.current === engine) engineRef.current = null;
    };
  }, []);

  // Switching language should never leave an old-language reply playing.
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.cancelSpeech();
    engine.stopListening();
    setState((previous) => ({ ...previous, interim: "", micError: null }));
  }, [lang]);

  const start = useCallback(() => {
    setState((previous) => ({ ...previous, micError: null }));
    engineRef.current?.startListening();
  }, []);

  const stop = useCallback(() => {
    engineRef.current?.stopListening();
    setState((previous) => ({ ...previous, interim: "" }));
  }, []);

  const speak = useCallback((text, options) => {
    engineRef.current?.speak(text, options);
  }, []);

  const cancelSpeech = useCallback(() => {
    engineRef.current?.cancelSpeech();
  }, []);

  const clearError = useCallback(() => {
    setState((previous) => ({ ...previous, micError: null }));
  }, []);

  const clearInterim = useCallback(() => {
    setState((previous) => ({ ...previous, interim: "" }));
  }, []);

  return {
    ...state,
    start,
    stop,
    speak,
    cancelSpeech,
    clearError,
    clearInterim,
  };
}
