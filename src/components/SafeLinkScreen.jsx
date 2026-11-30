/**
 * SafeLinkScreen.jsx — a small privacy check for pasted links.
 *
 * The check never opens or fetches the address. It looks only at the protocol
 * and hostname, then speaks the result with an explicit, unmissable disclaimer.
 */

import { useState } from "react";
import Icon from "./Icons.jsx";
import { AppFooter } from "./Chrome.jsx";
import { getCopy, SAFE_LINK_DISCLAIMER_EN } from "../i18n.js";
import { checkSafeLink, spokenSafeLink } from "../safelink.js";

const SAMPLES = [
  { value: "pmkisan.gov.in", official: true },
  { value: "https://scholarships.gov.in", official: true },
  { value: "pm-kisan-help.example", official: false },
  { value: "http://pmkisan.gov.in", official: false },
];

export default function SafeLinkScreen({ lang, onSpeak }) {
  const copy = getCopy(lang);
  const [value, setValue] = useState("");
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState(null);

  const runCheck = (rawInput) => {
    const target = typeof rawInput === "string" ? rawInput : value;
    if (!target.trim()) {
      setMessage(copy.requiredLink);
      setResult(null);
      return;
    }
    const next = checkSafeLink(target);
    setResult(next);
    setMessage(null);
    if (next.status !== "empty" && onSpeak) {
      onSpeak(spokenSafeLink(next, lang), { autoListen: false });
    }
  };

  const onSubmit = (event) => {
    event.preventDefault();
    runCheck();
  };

  const onPaste = async () => {
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.readText !== "function") {
        throw new Error("Clipboard unavailable");
      }
      const text = await navigator.clipboard.readText();
      setValue(text || "");
      setResult(null);
      setMessage(null);
    } catch {
      setMessage(copy.pasteUnavailable);
    }
  };

  const useSample = (sample) => {
    setValue(sample.value);
    setMessage(null);
    runCheck(sample.value);
  };

  const listen = () => {
    if (!result || !onSpeak) return;
    onSpeak(spokenSafeLink(result, lang), { autoListen: false });
  };

  const reasonText =
    result?.reason === "no-https"
      ? copy.noHttps
      : result?.reason === "lookalike"
        ? copy.lookalike
        : result?.reason === "not-gov"
          ? copy.notGov
          : null;

  return (
    <main className="screen" id="safelink-screen">
      <section className="safe-hero" aria-labelledby="safe-title">
        <span className="safe-hero-mark" aria-hidden="true">
          <Icon name="shield" size={24} />
        </span>
        <div>
          <p className="eyebrow">
            <Icon name="lock" size={13} />
            {copy.safeEyebrow}
          </p>
          <h1 className="papers-title" id="safe-title">
            {copy.safeTitle}
          </h1>
          <p className="papers-sub">{copy.safeSubtitle}</p>
        </div>
      </section>

      <form className="check-form" onSubmit={onSubmit}>
        <div>
          <label className="field-label" htmlFor="safe-link-input">
            {copy.linkLabel}
          </label>
          <input
            id="safe-link-input"
            className="input"
            type="text"
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck="false"
            placeholder={copy.linkPlaceholder}
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              if (message) setMessage(null);
            }}
            aria-describedby="safe-link-hint"
          />
          <p className="field-hint" id="safe-link-hint">
            {copy.safeIntro}
          </p>
        </div>

        <div className="check-actions">
          <button type="button" className="btn btn-ghost" onClick={onPaste}>
            <Icon name="paste" size={18} />
            {copy.paste}
          </button>
          <button type="submit" className="btn btn-primary">
            <Icon name="search" size={18} />
            {copy.check}
          </button>
        </div>
        <p className="tiny muted row" style={{ gap: 6 }}>
          <Icon name="lock" size={13} />
          <span>{copy.privacyNote}</span>
        </p>
      </form>

      {message ? (
        <p className="notice notice--warn" role="status">
          <Icon name="alert" size={18} />
          <span>{message}</span>
        </p>
      ) : null}

      {!result ? (
        <section className="card-flat" aria-live="polite">
          <div className="result-heading-row">
            <span className="result-icon" aria-hidden="true">
              <Icon name="shieldQuestion" size={20} />
            </span>
            <div>
              <p className="result-title">{copy.emptyResultTitle}</p>
              <p className="result-body muted">{copy.emptyResultBody}</p>
            </div>
          </div>
          <div className="disclaimer-line">
            <Icon name="info" size={13} />
            <span>
              <strong>{SAFE_LINK_DISCLAIMER_EN}</strong>
              <br />
              {copy.disclaimerNote}
            </span>
          </div>
        </section>
      ) : (
        <section
          className="result-card"
          data-tone={result.status === "official" ? "official" : result.status === "invalid" ? "invalid" : "unsafe"}
          aria-live="assertive"
        >
          <div className="result-heading-row">
            <span className="result-icon" aria-hidden="true">
              <Icon
                name={
                  result.status === "official"
                    ? "shield"
                    : result.status === "invalid"
                      ? "help"
                      : "shieldAlert"
                }
                size={20}
              />
            </span>
            <div className="grow">
              <p className="result-title">
                {result.status === "official"
                  ? copy.officialTitle
                  : result.status === "invalid"
                    ? copy.invalidTitle
                    : copy.unsafeTitle}
              </p>
              <p className="result-body">
                {result.status === "official"
                  ? copy.officialBody
                  : result.status === "invalid"
                    ? copy.invalidBody
                    : reasonText}
              </p>
            </div>
          </div>

          {result.host ? (
            <div>
              <p className="sheet-section-label" style={{ marginBottom: 4 }}>
                {copy.hostLabel}
              </p>
              <p className="result-host">{result.host}</p>
            </div>
          ) : null}

          {result.status === "official" && result.assumedHttps ? (
            <p className="tiny muted">{copy.presumedHttps}</p>
          ) : null}

          <button type="button" className="btn btn-ghost btn-block" onClick={listen}>
            <Icon name="speaker" size={18} />
            {copy.listenResult}
          </button>

          <div className="disclaimer-line">
            <Icon name="info" size={13} />
            <span>
              <strong>{SAFE_LINK_DISCLAIMER_EN}</strong>
              <br />
              {copy.disclaimer}
              <br />
              {copy.disclaimerNote}
            </span>
          </div>
        </section>
      )}

      <section className="stack-sm" aria-label={copy.sampleLabel}>
        <p className="options-label">{copy.sampleLabel}</p>
        <div className="chip-row">
          {SAMPLES.map((sample) => (
            <button
              key={sample.value}
              type="button"
              className="chip"
              onClick={() => useSample(sample)}
            >
              <Icon
                name={sample.official ? "shield" : "shieldAlert"}
                size={15}
              />
              <span style={{ wordBreak: "break-all" }}>{sample.value}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="card" aria-labelledby="checks-heading">
        <div className="section-heading">
          <h2 className="section-title" id="checks-heading">
            {copy.whatChecks}
          </h2>
          <span className="pill">{copy.demoShort}</span>
        </div>
        <div className="checks-list" style={{ marginTop: 10 }}>
          <p className="check-row">
            <Icon name="lock" size={16} />
            <span>{copy.checkHttps}</span>
          </p>
          <p className="check-row">
            <Icon name="shield" size={16} />
            <span>{copy.checkGov}</span>
          </p>
          <p className="check-row">
            <Icon name="alert" size={16} />
            <span>{copy.checkWords}</span>
          </p>
        </div>
      </section>

      <p className="notice notice--soft">
        <Icon name="info" size={17} />
        <span>
          <strong>{SAFE_LINK_DISCLAIMER_EN}</strong> {copy.disclaimerNote}
        </span>
      </p>

      <AppFooter lang={lang} />
    </main>
  );
}
