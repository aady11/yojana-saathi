/**
 * BoloScreen.jsx — the voice-first home screen.
 *
 * Layout order follows the brief: greeting → big mic → assistant sentence →
 * live speech → option cards → example chips. Everything has a tap path, so the
 * screen remains usable when the microphone is blocked or unsupported.
 */

import Icon from "./Icons.jsx";
import { SoundBars, MicButton } from "./Mic.jsx";
import ChoiceCards from "./ChoiceCards.jsx";
import Results from "./Results.jsx";
import { AppFooter } from "./Chrome.jsx";
import { EXAMPLE_PHRASES, STARTERS, AGE_GROUPS } from "../lexicon.js";
import { fill, getCopy } from "../i18n.js";
import {
  PHASES,
  GUIDE_DOCUMENTS,
  PROFILE_QUESTIONS,
  faqs,
  faqById,
  getQuestionView,
  getReadingView,
  getGuideView,
  getProfileChips,
  getResultsCounts,
} from "../conversation.js";

function titleForError(type, copy) {
  if (type === "blocked") return { title: copy.micBlockedTitle, body: copy.micBlockedBody };
  if (type === "unsupported") return { title: copy.micUnsupportedTitle, body: copy.micUnsupportedBody };
  if (type === "no-mic") return { title: copy.noMicTitle, body: copy.noMicBody };
  if (type === "network") return { title: copy.networkError, body: copy.silenceBody };
  return { title: copy.unknownVoiceError, body: copy.micUnsupportedBody };
}

function documentItems(lang) {
  return GUIDE_DOCUMENTS.map((doc) => ({
    id: doc.id,
    icon: "file",
    label: doc.name[lang] || doc.name.en,
    wide: false,
  }));
}

function starterItems(lang) {
  return STARTERS.map((starter) => ({
    id: starter.id,
    icon: starter.icon,
    label: starter.title[lang] || starter.title.en,
    hint: starter.hint[lang] || starter.hint.en,
    wide: true,
    starter,
  }));
}

function profileItems(view, lang) {
  if (!view) return [];
  return view.options.map((option) => ({
    id: option.id,
    icon: option.icon || "user",
    label: option.label[lang] || option.label.en,
    wide: view.options.length > 4 && (option.label.en || "").length > 18,
  }));
}

export default function BoloScreen({
  lang,
  conv,
  voice,
  lastHeard,
  retryKind,
  confirmCandidate,
  onMicPress,
  onText,
  onAction,
  onChooseScheme,
  onSpeakPrompt,
  onOpenGuide,
  onOpenPapers,
  onConfirmYes,
  onConfirmNo,
}) {
  const copy = getCopy(lang);
  const questionView = getQuestionView(conv, lang);
  const readingView = getReadingView(conv, lang);
  const guideView = getGuideView(conv, lang);
  const counts = getResultsCounts(conv);
  const profileChips = getProfileChips(conv, lang);

  const effectiveMicError = voice.micError || (!voice.supported ? "unsupported" : null);
  const micHasError = Boolean(effectiveMicError);
  const micStatus = voice.speaking
    ? "speaking"
    : voice.listening
      ? "listening"
      : micHasError
        ? "blocked"
        : "idle";

  const greeting = lang === "hi" ? copy.greetingHi : copy.greetingEn;
  const heard = voice.interim || lastHeard || "";

  const showExamples =
    !confirmCandidate &&
    (conv.phase === PHASES.GREET ||
      conv.phase === PHASES.UNSUPPORTED ||
      conv.phase === PHASES.FAQ ||
      micHasError ||
      voice.noVoice ||
      retryKind);

  const showStarters =
    !confirmCandidate &&
    (conv.phase === PHASES.UNSUPPORTED ||
      (conv.phase === PHASES.GREET &&
        (conv.showTapCards || micHasError || voice.noVoice)));

  const handleStarter = (starter) => {
    if (!starter) return;
    if (starter.action === "faqTopics") {
      onAction({ type: "FAQ_TOPICS" });
      return;
    }
    const phrase = starter.phrase[lang] || starter.phrase.en;
    onAction({ type: "REQUEST", text: phrase });
  };

  const chooseProfile = (item) => {
    if (!questionView) return;
    if (questionView.key === "age") {
      const group = AGE_GROUPS.find((entry) => entry.id === item.id);
      if (group) {
        onAction({
          type: "ANSWER",
          key: "age",
          value: { ageRange: [group.min, group.max] },
        });
      }
      return;
    }
    onAction({ type: "ANSWER", key: questionView.key, value: item.id });
  };

  const yesNoItems = [
    { id: "yes", icon: "check", label: copy.yes },
    { id: "no", icon: "close", label: copy.no },
  ];

  return (
    <main className="screen" id="bolo-screen">
      <section className="bolo-hero" aria-labelledby="greeting">
        <p className="eyebrow">
          <Icon name="mic" size={13} />
          {copy.boloEyebrow}
        </p>
        <h1 className="display-greeting" id="greeting">
          {greeting}
          <span className="greeting-dot">{lang === "hi" ? "।" : "."}</span>
        </h1>
      </section>

      <div className="mic-stage">
        <MicButton status={micStatus} onClick={onMicPress} lang={lang} />
        <p className="mic-caption" aria-live="polite">
          {voice.speaking ? (
            <>
              <strong>{copy.speaking}</strong>
              <span className="row" style={{ justifyContent: "center", gap: 6, marginTop: 2 }}>
                <SoundBars />
                <span className="tiny">{copy.tapToStop}</span>
              </span>
            </>
          ) : voice.listening ? (
            <strong>{copy.listening}</strong>
          ) : (
            copy.tapToSpeak
          )}
        </p>
      </div>

      <div className="assistant-block">
        <div className="assistant-meta">
          <Icon name="speaker" size={13} />
          <span>{copy.assistant}</span>
          {voice.speaking ? <SoundBars /> : null}
        </div>
        <p className="assistant-sentence" aria-live="polite">
          {conv.prompt[lang] || conv.prompt.en}
        </p>
      </div>

      <div className="heard-block">
        <span className="heard-label">{copy.youSaid}</span>
        <p className="live-speech" aria-live="polite">
          {voice.interim ? <strong>{voice.interim}</strong> : heard || "—"}
        </p>
      </div>

      {voice.noVoice ? (
        <p className="voice-note">
          <Icon name="speaker" size={15} />
          <span>{copy.noVoiceNotice}</span>
        </p>
      ) : null}

      {micHasError ? (
        <div className="notice notice--warn">
          <Icon name="alert" size={18} />
          <div className="grow">
            <p className="strong">{titleForError(effectiveMicError, copy).title}</p>
            <p className="small">{titleForError(effectiveMicError, copy).body}</p>
            {effectiveMicError !== "unsupported" ? (
              <button
                type="button"
                className="btn btn-ghost"
                style={{ marginTop: 8 }}
                onClick={onMicPress}
              >
                <Icon name="refresh" size={17} />
                {copy.retryMic}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {retryKind && !voice.listening && !voice.speaking ? (
        <div className="notice notice--warn" role="status">
          <Icon name="clock" size={18} />
          <div className="grow">
            <p className="strong">
              {retryKind === "confirmNo" ? copy.sayAgainTitle : copy.silenceTitle}
            </p>
            <p className="small">
              {retryKind === "confirmNo" ? copy.sayAgainBody : copy.silenceBody}
            </p>
            <button
              type="button"
              className="btn btn-primary"
              style={{ marginTop: 8 }}
              onClick={onMicPress}
            >
              <Icon name="mic" size={18} />
              {copy.retryMic}
            </button>
          </div>
        </div>
      ) : null}

      {confirmCandidate ? (
        <div className="card card-warm" aria-live="assertive">
          <p className="assistant-meta">
            <Icon name="help" size={13} />
            {copy.yourWords}
          </p>
          <p className="assistant-sentence assistant-sentence--compact" style={{ marginTop: 4 }}>
            “{confirmCandidate}”
          </p>
          <p className="strong" style={{ marginTop: 12 }}>
            {copy.didYouSay}
          </p>
          <div className="btn-half-row" style={{ marginTop: 8 }}>
            <button type="button" className="btn btn-primary" onClick={onConfirmYes}>
              <Icon name="check" size={18} />
              {copy.confirmYes}
            </button>
            <button type="button" className="btn btn-ghost" onClick={onConfirmNo}>
              <Icon name="refresh" size={18} />
              {copy.confirmNo}
            </button>
          </div>
        </div>
      ) : null}

      <div className="command-row" aria-label={lang === "hi" ? "आवाज़ नियंत्रण" : "Conversation controls"}>
        <button type="button" className="btn-quiet" onClick={onSpeakPrompt}>
          <Icon name="speaker" size={17} />
          {copy.readAgain}
        </button>
        {conv.phase === PHASES.PROFILE ? (
          <>
            <button type="button" className="btn-quiet" onClick={() => onAction({ type: "NEXT" })}>
              <Icon name="chevronRight" size={17} />
              {copy.skip}
            </button>
            <button type="button" className="btn-quiet" onClick={() => onAction({ type: "BACK" })}>
              <Icon name="arrowLeft" size={17} />
              {copy.back}
            </button>
          </>
        ) : null}
        {[PHASES.READING, PHASES.DOC_GUIDE].includes(conv.phase) ? (
          <>
            <button type="button" className="btn-quiet" onClick={() => onAction({ type: "BACK" })}>
              <Icon name="arrowLeft" size={17} />
              {copy.back}
            </button>
            <button type="button" className="btn-quiet" onClick={() => onAction({ type: "NEXT" })}>
              <Icon name="chevronRight" size={17} />
              {copy.next}
            </button>
          </>
        ) : null}
        {conv.phase === PHASES.FAQ ? (
          <button type="button" className="btn-quiet" onClick={() => onAction({ type: "FAQ_TOPICS" })}>
            <Icon name="help" size={17} />
            {copy.faqAnother}
          </button>
        ) : null}
        {conv.phase === PHASES.RESULTS ? (
          <button type="button" className="btn-quiet" onClick={() => onAction({ type: "CHANGE_ANSWERS" })}>
            <Icon name="refresh" size={17} />
            {copy.changeAnswers}
          </button>
        ) : null}
      </div>

      {!confirmCandidate && questionView ? (
        <ChoiceCards
          items={profileItems(questionView, lang)}
          onChoose={chooseProfile}
          selectedId={questionView.selectedId}
          label={`${copy.chooseAnswer} · ${questionView.progressLabel}`}
          ariaLabel={PROFILE_QUESTIONS[questionView.key]?.prompt[lang]}
        />
      ) : null}

      {!confirmCandidate &&
      conv.optionsKind === "yesno" &&
      [PHASES.INTENT_CONFIRM, PHASES.DOC_GUIDE].includes(conv.phase) ? (
        <ChoiceCards
          items={yesNoItems}
          onChoose={(item) => onAction({ type: "YES_NO", value: item.id })}
          label={copy.chooseAnswer}
        />
      ) : null}

      {!confirmCandidate && conv.optionsKind === "documents" ? (
        <ChoiceCards
          items={documentItems(lang)}
          onChoose={(item) => onAction({ type: "PICK_DOCUMENT", id: item.id })}
          label={copy.chooseAnswer}
        />
      ) : null}

      {!confirmCandidate && conv.optionsKind === "faqs" ? (
        <ChoiceCards
          items={faqs.map((faq) => ({
            id: faq.id,
            icon: "help",
            label: faq.question[lang] || faq.question.en,
            wide: true,
          }))}
          onChoose={(item) => onAction({ type: "PICK_FAQ", id: item.id })}
          label={copy.commonQuestions}
        />
      ) : null}

      {showStarters ? (
        <ChoiceCards
          items={starterItems(lang)}
          onChoose={(item) => handleStarter(item.starter)}
          label={copy.chooseAnswer}
        />
      ) : null}

      {conv.phase === PHASES.RESULTS && conv.results ? (
        <section className="stack" aria-labelledby="results-heading">
          <div className="section-heading">
            <div>
              <p className="eyebrow">
                <Icon name="check" size={13} />
                {copy.resultsEyebrow}
              </p>
              <h2 className="section-title" id="results-heading">
                {copy.resultsTitle}
              </h2>
            </div>
            <span className="pill pill--saffron">
              {counts.eligible + counts.check > 0
                ? fill(copy.schemesPossible, { n: counts.eligible + counts.check })
                : copy.schemesNone}
            </span>
          </div>
          <p className="section-note">{copy.resultsNote}</p>
          {profileChips.length ? (
            <div className="profile-summary" aria-label={copy.yourAnswers}>
              {profileChips.map((chip) => (
                <span className="profile-chip" key={chip}>
                  {chip}
                </span>
              ))}
            </div>
          ) : null}
          <Results
            results={conv.results}
            lang={lang}
            onChoose={onChooseScheme}
            chosenId={conv.chosenSchemeId}
            offeredId={conv.offeredSchemeId}
          />
          <button
            type="button"
            className="btn btn-ghost btn-block"
            onClick={() => onAction({ type: "RESET" })}
          >
            <Icon name="refresh" size={18} />
            {copy.startOver}
          </button>
        </section>
      ) : null}

      {conv.phase === PHASES.READING && readingView ? (
        <section className="reading-card" aria-labelledby="reading-heading">
          <div className="row-between">
            <span className="pill pill--ink">{copy.readingTitle}</span>
            <span className="tiny muted">
              {readingView.view?.label || `${readingView.index + 1} / ${readingView.total}`}
            </span>
          </div>
          <p className="section-title" id="reading-heading">
            {readingView.scheme?.name[lang] || readingView.scheme?.name.en}
          </p>
          <div className="reading-progress" aria-hidden="true">
            {Array.from({ length: readingView.total }).map((_, index) => (
              <span
                key={`reading-dot-${index}`}
                className={`reading-dot${index < readingView.index ? " is-done" : ""}${
                  index === readingView.index ? " is-current" : ""
                }`}
              />
            ))}
          </div>
          <p className="small">
            <strong>{readingView.view?.label}:</strong> {readingView.view?.text}
          </p>
          <div className="btn-half-row">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() =>
                onAction({
                  type: "OPEN_DOC_FROM_READING",
                  id: readingView.view?.docId || readingView.scheme?.docIds?.[0],
                })
              }
            >
              <Icon name="book" size={18} />
              {readingView.view?.docId ? copy.readingHowTo : copy.readingMissing}
            </button>
            <button type="button" className="btn btn-primary" onClick={onOpenPapers}>
              <Icon name="papers" size={18} />
              {copy.openPapers}
            </button>
          </div>
          <div className="row wrap" style={{ gap: 8 }}>
            <button type="button" className="btn-quiet" onClick={() => onAction({ type: "NEXT" })}>
              <Icon name="chevronRight" size={17} />
              {copy.next}
            </button>
            <button type="button" className="btn-quiet" onClick={() => onAction({ type: "BACK" })}>
              <Icon name="arrowLeft" size={17} />
              {copy.back}
            </button>
            <button
              type="button"
              className="btn-quiet"
              onClick={() =>
                onOpenGuide(readingView.view?.docId || readingView.scheme?.docIds?.[0])
              }
            >
              <Icon name="book" size={17} />
              {copy.openFullGuide}
            </button>
          </div>
        </section>
      ) : null}

      {conv.phase === PHASES.DOC_GUIDE && guideView ? (
        <section className="reading-card" aria-labelledby="guide-heading">
          <div className="row-between">
            <span className="pill pill--saffron">{copy.docGuideTitle}</span>
            <span className="tiny muted">
              {guideView.stage === "need" ? copy.docGuideNeed : `${copy.docGuideSteps} · ${Math.max(1, guideView.stepIndex + 1)}/5`}
            </span>
          </div>
          <p className="section-title" id="guide-heading">
            {guideView.doc.name[lang] || guideView.doc.name.en}
          </p>
          <p className="small">
            <strong>{copy.needLabel}:</strong> {guideView.doc.need[lang] || guideView.doc.need.en}
          </p>
          {guideView.stepIndex >= 0 && !guideView.atEnd ? (
            <p className="small">
              <strong>
                {copy.stepsLabel} {guideView.stepIndex + 1}:
              </strong>{" "}
              {guideView.doc.steps[guideView.stepIndex][lang] ||
                guideView.doc.steps[guideView.stepIndex].en}
            </p>
          ) : null}
          <button
            type="button"
            className="btn btn-ghost btn-block"
            onClick={() => onOpenGuide(guideView.doc.id)}
          >
            <Icon name="book" size={18} />
            {copy.openFullGuide}
          </button>
        </section>
      ) : null}

      {conv.phase === PHASES.FAQ && conv.faqId && faqById[conv.faqId] ? (
        <section className="card-flat" aria-labelledby="faq-heading">
          <p className="eyebrow">
            <Icon name="help" size={13} />
            {copy.faqTitle}
          </p>
          <p className="section-title" id="faq-heading" style={{ marginTop: 3 }}>
            {faqById[conv.faqId].question[lang] || faqById[conv.faqId].question.en}
          </p>
          <p className="section-note" style={{ marginTop: 4 }}>
            {copy.resultsNote}
          </p>
        </section>
      ) : null}

      {showExamples ? (
        <section className="stack-sm" aria-label={copy.trySaying}>
          <p className="options-label">{copy.trySaying}</p>
          <div className="chip-row">
            {EXAMPLE_PHRASES.map((example) => (
              <button
                key={example.id}
                type="button"
                className="chip"
                onClick={() =>
                  onAction({ type: "REQUEST", text: example.text[lang] || example.text.en })
                }
              >
                <Icon name={example.icon} size={15} />
                <span>{example.text[lang] || example.text.en}</span>
              </button>
            ))}
          </div>
          <p className="tiny muted">{copy.exampleHint}</p>
          {conv.phase !== PHASES.UNSUPPORTED ? (
            <button
              type="button"
              className="chip chip--accent"
              onClick={() => onAction({ type: "FAQ_TOPICS" })}
            >
              <Icon name="help" size={15} />
              <span>{copy.commonQuestions}</span>
            </button>
          ) : null}
        </section>
      ) : null}

      <AppFooter lang={lang} />
    </main>
  );
}
