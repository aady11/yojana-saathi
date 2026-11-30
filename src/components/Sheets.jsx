/**
 * Sheets.jsx — modal sheets used for document guides and the header menu.
 * Bottom sheets stay inside the phone frame; Escape and Close both dismiss.
 */

import { useEffect, useRef, useState } from "react";
import Icon from "./Icons.jsx";
import { COPY, DEMO_DISCLAIMER_EN, fill, getCopy } from "../i18n.js";

export function Sheet({ title, subtitle, onClose, closeLabel, children }) {
  const closeRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const titleId = useRef(`sheet-title-${Math.random().toString(36).slice(2, 8)}`).current;

  // Run once per opening. Parents pass inline onClose functions, so depending on
  // that prop would steal focus back to Close after every speech-state update.
  useEffect(() => {
    const previous = document.activeElement;
    if (closeRef.current) closeRef.current.focus();
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current?.();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (previous && typeof previous.focus === "function") {
        try {
          previous.focus();
        } catch {
          // The trigger may have been removed after navigation.
        }
      }
    };
  }, []);

  return (
    <div className="sheet-layer">
      <button
        type="button"
        className="sheet-backdrop"
        aria-label={closeLabel || COPY.en.close}
        tabIndex={-1}
        onClick={onClose}
      />
      <section className="sheet sheet-wide" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="sheet-handle" aria-hidden="true" />
        <div className="sheet-head">
          <div className="grow">
            <h2 className="sheet-title" id={titleId}>
              {title}
            </h2>
            {subtitle ? <p className="sheet-sub">{subtitle}</p> : null}
          </div>
          <button
            type="button"
            className="sheet-close"
            aria-label={closeLabel || COPY.en.close}
            onClick={onClose}
            ref={closeRef}
          >
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="sheet-body">{children}</div>
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Document guide                                                             */
/* -------------------------------------------------------------------------- */

export function DocSheet({ doc, lang, onClose, onSpeak }) {
  const copy = getCopy(lang);
  if (!doc) return null;
  const name = doc.name[lang] || doc.name.en;
  const need = doc.need[lang] || doc.need.en;
  const steps = doc.steps.map((step) => step[lang] || step.en);

  const listen = () => {
    if (!onSpeak) return;
    const first = steps[0] || "";
    onSpeak(
      lang === "hi"
        ? `${name}: ${need} पहला चरण: ${first}`
        : `${name}: ${need} First step: ${first}`,
      { autoListen: false }
    );
  };

  return (
    <Sheet title={name} subtitle={copy.howToGet} onClose={onClose} closeLabel={copy.close}>
      <div className="need-box">
        <span className="need-label">{copy.needLabel}</span>
        {need}
      </div>

      <div>
        <p className="sheet-section-label" style={{ marginBottom: 6 }}>
          {copy.stepsLabel}
        </p>
        <ol className="numbered-steps">
          {steps.map((step, index) => (
            <li key={`${doc.id}-step-${index}`}>
              <span className="step-number" aria-hidden="true">
                {index + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      <button type="button" className="btn btn-primary btn-block" onClick={listen}>
        <Icon name="speaker" size={19} />
        {copy.listen}
      </button>

      {doc.portal ? (
        <div className="sheet-portal">
          <span className="sheet-section-label">{copy.officialPortal}</span>
          <a
            className="btn btn-ghost btn-block"
            href={doc.portal}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="external" size={18} />
            {doc.portalName || doc.portal}
          </a>
          <p className="tiny muted">{copy.externalLink}</p>
        </div>
      ) : (
        <p className="notice">
          <Icon name="info" size={17} />
          <span>{copy.noPortalForDoc}</span>
        </p>
      )}

      <p className="disclaimer-line">
        <Icon name="info" size={13} />
        <span>{copy.sampleGuideNote}</span>
      </p>
    </Sheet>
  );
}

/* -------------------------------------------------------------------------- */
/* Header menu                                                                */
/* -------------------------------------------------------------------------- */

export function MenuSheet({ lang, onLanguageChange, onDelete, onClose, hasSaved }) {
  const copy = getCopy(lang);
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <Sheet
      title={copy.menuTitle}
      subtitle={copy.menuSub}
      onClose={onClose}
      closeLabel={copy.close}
    >
      <div>
        <p className="sheet-section-label" style={{ marginBottom: 6 }}>
          {copy.languageLabel}
        </p>
        <div className="menu-list" role="group" aria-label={copy.languageLabel}>
          <button
            type="button"
            className={`menu-row${lang === "hi" ? " menu-row--selected" : ""}`}
            onClick={() => onLanguageChange("hi")}
            aria-pressed={lang === "hi"}
          >
            <span className="menu-row-label">
              <Icon name="globe" size={18} fallback="info" />
              <span>
                हिन्दी
                <small>Hindi</small>
              </span>
            </span>
            {lang === "hi" ? <Icon name="check" size={18} /> : null}
          </button>
          <button
            type="button"
            className={`menu-row${lang === "en" ? " menu-row--selected" : ""}`}
            onClick={() => onLanguageChange("en")}
            aria-pressed={lang === "en"}
          >
            <span className="menu-row-label">
              <Icon name="book" size={18} />
              <span>
                English
                <small>अंग्रेज़ी</small>
              </span>
            </span>
            {lang === "en" ? <Icon name="check" size={18} /> : null}
          </button>
        </div>
      </div>

      <div className="card-flat">
        <p className="strong">{copy.aboutTitle}</p>
        <p className="small muted" style={{ marginTop: 4 }}>
          {copy.aboutBody}
        </p>
        <p className="tiny" style={{ marginTop: 8, fontWeight: 600 }}>
          {DEMO_DISCLAIMER_EN}
        </p>
      </div>

      <div>
        <p className="sheet-section-label" style={{ marginBottom: 6 }}>
          {copy.privacyTitle}
        </p>
        <div className="menu-list">
          <div className="menu-row">
            <span className="menu-row-label">
              <Icon name="lock" size={18} />
              {copy.privacySaved}
            </span>
            <span className="tiny muted">{hasSaved ? copy.savedDataYes : copy.savedDataNone}</span>
          </div>
          <div className="menu-row">
            <span className="menu-row-label">
              <Icon name="wifiOff" size={18} />
              {copy.privacyNoServer}
            </span>
            <span className="tiny muted">{copy.privacyNoLogin}</span>
          </div>
        </div>
        <p className="notice" style={{ marginTop: 8 }}>
          <Icon name="speaker" size={17} />
          <span>{copy.voiceTip}</span>
        </p>
      </div>

      {!confirmDelete ? (
        <button
          type="button"
          className="menu-row menu-row--danger"
          onClick={() => setConfirmDelete(true)}
        >
          <span className="menu-row-label">
            <Icon name="trash" size={18} />
            <span>
              {copy.deleteData}
              <small>{copy.deleteDataHint}</small>
            </span>
          </span>
          <Icon name="chevronRight" size={17} />
        </button>
      ) : (
        <div className="stack-sm">
          <div className="delete-warning">
            <p className="strong">{copy.deleteTitle}</p>
            <p style={{ marginTop: 3 }}>{copy.deleteBody}</p>
          </div>
          <div className="btn-half-row">
            <button type="button" className="btn btn-ghost" onClick={() => setConfirmDelete(false)}>
              {copy.keepData}
            </button>
            <button type="button" className="btn btn-danger" onClick={onDelete}>
              <Icon name="trash" size={18} />
              {copy.deleteConfirm}
            </button>
          </div>
        </div>
      )}

      <button type="button" className="btn btn-ghost btn-block" onClick={onClose}>
        {copy.close}
      </button>
    </Sheet>
  );
}
