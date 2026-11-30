/**
 * PapersScreen.jsx — "Mere Kaagaz".
 *
 * A chosen scheme is a local package of papers: documents can be ticked off and
 * opened for a guide, while the four form steps highlight where the person is.
 * Step position is derived from the ticked papers and lightweight in-memory
 * flags; only the scheme and ticked papers are persisted.
 */

import { useEffect, useState } from "react";
import Icon from "./Icons.jsx";
import ProgressRing from "./ProgressRing.jsx";
import { AppFooter } from "./Chrome.jsx";
import { fill, getCopy } from "../i18n.js";
import { documentsById, schemeById } from "../conversation.js";

function EmptyPapersArt() {
  return (
    <svg
      className="empty-art"
      viewBox="0 0 180 140"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M34 42h44l30 30h38v54H34z" fill="var(--surface)" />
      <path d="M34 42h44l30 30v54H34z" fill="none" />
      <path d="M78 42v30h30" />
      <path d="M52 88h36M52 98h50M52 108h26" />
      <circle cx="128" cy="45" r="20" fill="var(--saffron-wash)" stroke="var(--saffron)" />
      <path d="M119 45l6 6 11-12" stroke="var(--ink)" strokeWidth="2" />
      <path d="M118 12v-7M148 20l5-5M151 49h7" stroke="var(--saffron)" />
      <path d="M22 112h4M22 122h8M14 102h4" stroke="var(--line)" />
      <path d="M108 22c4-8 12-12 20-12" stroke="var(--saffron)" strokeDasharray="2 6" />
    </svg>
  );
}

export default function PapersScreen({
  lang,
  chosenSchemeId,
  tickedDocs = [],
  onToggleDoc,
  onOpenDoc,
  onShowBolo,
  onListen,
}) {
  const copy = getCopy(lang);
  const scheme = chosenSchemeId ? schemeById[chosenSchemeId] : null;
  const [portalVisited, setPortalVisited] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setPortalVisited(false);
    setSubmitted(false);
  }, [chosenSchemeId]);

  if (!scheme) {
    return (
      <main className="screen" id="papers-screen">
        <section className="empty-state">
          <EmptyPapersArt />
          <h1 className="empty-title">{copy.emptyTitle}</h1>
          <p className="empty-body">{copy.emptyBody}</p>
          <button type="button" className="btn btn-primary" onClick={onShowBolo}>
            <Icon name="mic" size={18} />
            {copy.findMyScheme}
          </button>
        </section>
        <p className="notice notice--soft">
          <Icon name="info" size={18} />
          <span>{copy.papersSubtitle}</span>
        </p>
        <div className="grow" />
        <AppFooter lang={lang} />
      </main>
    );
  }

  const docIds = scheme.docIds || [];
  const validTicked = docIds.filter((id) => tickedDocs.includes(id));
  const total = docIds.length;
  const done = validTicked.length;
  const allDocs = total > 0 && done >= total;

  const currentStep = !allDocs ? 1 : !portalVisited ? 2 : !submitted ? 3 : 4;

  const steps = [
    {
      number: 1,
      icon: "papers",
      title: copy.stepGather,
      note: copy.stepGatherNote,
    },
    {
      number: 2,
      icon: "shield",
      title: copy.stepPortal,
      note: copy.stepPortalNote,
    },
    {
      number: 3,
      icon: "clipboard",
      title: copy.stepFill,
      note: copy.stepFillNote,
    },
    {
      number: 4,
      icon: "check",
      title: copy.stepReceipt,
      note: copy.stepReceiptNote,
    },
  ];

  const progressLabel = fill(copy.tickProgressAria, {
    n: done,
    total,
    scheme: scheme.name[lang] || scheme.name.en,
  });

  return (
    <main className="screen" id="papers-screen">
      <section aria-labelledby="papers-heading">
        <p className="eyebrow">
          <Icon name="papers" size={13} />
          {copy.papersEyebrow}
        </p>
        <h1 className="papers-title" id="papers-heading">
          {copy.papersTitle}
        </h1>
        <p className="papers-sub">{copy.papersSubtitle}</p>
      </section>

      <section className="papers-header-card" aria-label={progressLabel}>
        <ProgressRing
          value={done}
          total={total}
          label={progressLabel}
          caption={copy.docReady}
        />
        <div className="grow">
          <p className="eyebrow" style={{ marginBottom: 2 }}>
            <Icon name="check" size={13} />
            {copy.chosenTag}
          </p>
          <h2 className="papers-title">{scheme.name[lang] || scheme.name.en}</h2>
          <p className="papers-sub">{scheme.benefit[lang] || scheme.benefit.en}</p>
          <p className="tiny muted" style={{ marginTop: 4 }}>
            {scheme.fullName[lang] || scheme.fullName.en}
          </p>
        </div>
      </section>

      <section className="stack-sm" aria-labelledby="docs-heading">
        <div className="section-heading">
          <h2 className="section-title" id="docs-heading">
            {copy.docsTitle}
          </h2>
          <span className="section-note">{fill(copy.docsReady, { n: done, total })}</span>
        </div>
        <p className="section-note">{copy.docsSubtitle}</p>

        {total === 0 ? (
          <p className="notice">
            <Icon name="info" size={17} />
            <span>{copy.docsNone}</span>
          </p>
        ) : (
          <div className="doc-list">
            {docIds.map((docId) => {
              const doc = documentsById[docId];
              if (!doc) return null;
              const name = doc.name[lang] || doc.name.en;
              const ticked = validTicked.includes(docId);
              return (
                <div className="doc-row" key={docId}>
                  <button
                    type="button"
                    className="doc-tick"
                    aria-pressed={ticked}
                    aria-label={fill(ticked ? copy.untickDoc : copy.tickDoc, { doc: name })}
                    onClick={() => onToggleDoc(docId)}
                  >
                    <span className="doc-tick-box" aria-hidden="true">
                      {ticked ? <Icon name="check" size={14} strokeWidth={2.2} /> : null}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="doc-open"
                    onClick={() => onOpenDoc(docId)}
                    aria-label={fill(copy.openGuideFor, { doc: name })}
                  >
                    <span className="doc-copy">
                      <span className={`doc-name${ticked ? " is-ticked" : ""}`}>{name}</span>
                      <span className="doc-guide-hint">
                        <Icon name="info" size={12} />
                        {copy.howToGet}
                      </span>
                    </span>
                    <Icon name="chevronRight" size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="stack-sm" aria-labelledby="steps-heading">
        <div className="section-heading">
          <h2 className="section-title" id="steps-heading">
            {copy.formStepsTitle}
          </h2>
          <span className="pill pill--saffron">{copy.current}</span>
        </div>
        <p className="section-note">{copy.formStepsNote}</p>

        <ol className="stepper">
          {steps.map((step) => {
            const isCurrent = step.number === currentStep;
            const isDone = step.number < currentStep;
            return (
              <li
                key={step.number}
                className={`step-item${isCurrent ? " is-current" : ""}${isDone ? " is-done" : ""}`}
                aria-current={isCurrent ? "step" : undefined}
              >
                <span className="step-marker" aria-hidden="true">
                  {isDone ? <Icon name="check" size={14} /> : step.number}
                </span>
                <span className="step-copy grow">
                  <span className="step-title">{step.title}</span>
                  <span className="step-note">{step.note}</span>
                </span>
                <span className="pill" style={{ alignSelf: "flex-start" }}>
                  {isCurrent ? copy.current : isDone ? copy.done : copy.toDo}
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      {currentStep === 3 ? (
        <button
          type="button"
          className="btn btn-ghost btn-block"
          onClick={() => setSubmitted(true)}
        >
          <Icon name="check" size={18} />
          {copy.markSubmitted}
        </button>
      ) : null}

      {submitted ? (
        <p className="pill pill--saffron" role="status">
          <Icon name="check" size={13} />
          {copy.submitted}
        </p>
      ) : null}

      <section className="portal-card" aria-label={copy.officialPortal}>
        <p className="eyebrow">
          <Icon name="shield" size={13} />
          {copy.officialPortal}
        </p>
        <p className="portal-host">
          <Icon name="link" size={14} />
          {scheme.portal.replace(/^https?:\/\//, "")}
        </p>
        <a
          className="btn btn-ink btn-block"
          href={scheme.portal}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setPortalVisited(true)}
        >
          <Icon name="external" size={18} />
          {copy.openPortal}
        </a>
        <p className="tiny muted">
          {copy.portalNote} {copy.externalLink}.
        </p>
      </section>

      <p className="notice">
        <Icon name="clock" size={17} />
        <span>{copy.receiptTip}</span>
      </p>

      <div className="btn-half-row">
        <button type="button" className="btn btn-ghost" onClick={onShowBolo}>
          <Icon name="refresh" size={18} />
          {copy.changeScheme}
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() =>
            onListen?.(
              `${scheme.name[lang] || scheme.name.en}: ${scheme.benefit[lang] || scheme.benefit.en}`
            )
          }
        >
          <Icon name="speaker" size={18} />
          {copy.listen}
        </button>
      </div>

      <AppFooter lang={lang} />
    </main>
  );
}
