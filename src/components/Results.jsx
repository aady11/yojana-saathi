/**
 * Results.jsx — scheme cards in the required order: Eligible, Check, then a
 * collapsed Not matching section that names the failed rule.
 */

import Icon from "./Icons.jsx";
import { getCopy } from "../i18n.js";
import { ELIGIBLE, CHECK, NOT_MATCHING } from "../eligibility.js";

function reasonIcon(status) {
  if (status === NOT_MATCHING) return "alert";
  if (status === CHECK) return "clock";
  return "check";
}

function statusLabel(status, copy) {
  if (status === ELIGIBLE) return copy.eligible;
  if (status === CHECK) return copy.check;
  return copy.notMatching;
}

export function SchemeCard({ result, lang, copy, chosenId, offeredId, onChoose }) {
  const scheme = result.scheme;
  const name = scheme.name[lang] || scheme.name.en;
  const fullName = scheme.fullName[lang] || scheme.fullName.en;
  const benefit = scheme.benefit[lang] || scheme.benefit.en;
  const reason = result.reason[lang] || result.reason.en;
  const chosen = chosenId === scheme.id;
  const top = offeredId === scheme.id;

  return (
    <button
      type="button"
      className={`scheme-card${result.status === ELIGIBLE ? " scheme-card--eligible" : ""}${
        chosen ? " scheme-card--chosen" : ""
      }`}
      onClick={() => onChoose(scheme.id)}
      aria-label={`${name}. ${statusLabel(result.status, copy)}. ${benefit} ${copy.chooseScheme}`}
    >
      <span className="scheme-card-top">
        <span className="grow">
          <span className="scheme-name">{name}</span>
          <span className="scheme-fullname">{fullName}</span>
        </span>
        <span className={`pill${result.status === ELIGIBLE ? " pill--saffron" : ""}`}>
          <Icon name={reasonIcon(result.status)} size={12} />
          {statusLabel(result.status, copy)}
        </span>
      </span>
      <span className="scheme-benefit">{benefit}</span>
      <span
        className={`scheme-reason${result.status === NOT_MATCHING ? " scheme-reason--error" : ""}`}
      >
        <Icon name={reasonIcon(result.status)} size={14} />
        <span>{reason}</span>
      </span>
      <span className="row wrap" style={{ gap: 6 }}>
        <span className="scheme-cta">
          <Icon name={chosen ? "check" : "plus"} size={14} />
          {chosen ? copy.chosenTag : copy.chooseScheme}
        </span>
        {top ? (
          <span className="pill pill--saffron" style={{ marginTop: 10 }}>
            {copy.topPick}
          </span>
        ) : null}
      </span>
    </button>
  );
}

export default function Results({ results, lang, onChoose, chosenId, offeredId }) {
  const copy = getCopy(lang);
  if (!results?.length) return null;

  const eligible = results.filter((item) => item.status === ELIGIBLE);
  const check = results.filter((item) => item.status === CHECK);
  const notMatching = results.filter((item) => item.status === NOT_MATCHING);

  return (
    <div className="stack" aria-live="polite">
      {eligible.length > 0 ? (
        <section className="scheme-list" aria-labelledby="eligible-heading">
          <div className="section-heading">
            <h3 className="section-title" id="eligible-heading">
              {copy.eligible}
            </h3>
            <span className="section-note">{eligible.length}</span>
          </div>
          {eligible.map((result) => (
            <SchemeCard
              key={result.id}
              result={result}
              lang={lang}
              copy={copy}
              chosenId={chosenId}
              offeredId={offeredId}
              onChoose={onChoose}
            />
          ))}
        </section>
      ) : null}

      {check.length > 0 ? (
        <section className="scheme-list" aria-labelledby="check-heading">
          <div className="section-heading">
            <h3 className="section-title" id="check-heading">
              {copy.check}
            </h3>
            <span className="section-note">{check.length}</span>
          </div>
          {check.map((result) => (
            <SchemeCard
              key={result.id}
              result={result}
              lang={lang}
              copy={copy}
              chosenId={chosenId}
              offeredId={offeredId}
              onChoose={onChoose}
            />
          ))}
        </section>
      ) : null}

      {notMatching.length > 0 ? (
        <details className="notmatching">
          <summary>
            <span className="row" style={{ gap: 7 }}>
              <Icon name="alert" size={16} />
              <span>
                {copy.notMatching}
                <span className="pill" style={{ marginLeft: 7 }}>
                  {notMatching.length}
                </span>
              </span>
            </span>
            <Icon name="chevronDown" size={17} />
          </summary>
          <div className="notmatching-body">
            <p className="tiny muted">{copy.notMatchingHint}</p>
            {notMatching.map((result) => {
              const scheme = result.scheme;
              const name = scheme.name[lang] || scheme.name.en;
              const rules = result.failedRules
                .map((rule) => rule.label[lang] || rule.label.en)
                .join(" ");
              return (
                <div className="nomatch-row" key={result.id}>
                  <p className="nomatch-name">{name}</p>
                  <p className="nomatch-rule">
                    <strong>{copy.failedRule}:</strong> {rules}
                  </p>
                </div>
              );
            })}
          </div>
        </details>
      ) : null}
    </div>
  );
}
