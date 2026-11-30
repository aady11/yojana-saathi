/**
 * ChoiceCards.jsx — the large tap targets used whenever the assistant needs a
 * choice. The same cards remain usable when the microphone is blocked.
 */

import Icon from "./Icons.jsx";

export default function ChoiceCards({
  items = [],
  onChoose,
  selectedId = null,
  label,
  ariaLabel,
}) {
  if (!items.length) return null;
  return (
    <section className="options-block" aria-label={ariaLabel || label}>
      {label ? <p className="options-label">{label}</p> : null}
      <div className="options-grid">
        {items.map((item) => {
          const selected = selectedId != null && selectedId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`option-card${item.wide ? " option-card--wide" : ""}${
                selected ? " is-selected" : ""
              }`}
              aria-pressed={selectedId != null ? selected : undefined}
              onClick={() => onChoose?.(item)}
            >
              <span className="option-icon" aria-hidden="true">
                <Icon name={item.icon || "paper"} size={18} />
              </span>
              <span className="grow">
                <span className="option-title">{item.label}</span>
                {item.hint ? <span className="option-hint">{item.hint}</span> : null}
              </span>
              {selected ? (
                <span className="doc-guide-hint" aria-hidden="true">
                  <Icon name="check" size={14} />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}
