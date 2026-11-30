/**
 * Mic.jsx — the one big microphone button and the speaking sound bars.
 * These are the only animated elements in the product (pulse + bars).
 */

import Icon from "./Icons.jsx";
import { getCopy } from "../i18n.js";

export function SoundBars() {
  return (
    <span className="sound-bars" aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
    </span>
  );
}

export function MicButton({ status, onClick, lang }) {
  const copy = getCopy(lang);
  const listening = status === "listening";
  const speaking = status === "speaking";
  const blocked = status === "blocked";

  const label = speaking
    ? copy.tapToStop
    : listening
      ? copy.tapMicStop
      : blocked
        ? copy.retryMic
        : copy.tapToSpeak;

  return (
    <div className={`mic-wrap${listening ? " is-listening" : ""}`}>
      <button
        type="button"
        className={`mic-button${speaking ? " mic-button--speaking" : ""}${
          blocked ? " mic-button--blocked" : ""
        }`}
        onClick={onClick}
        aria-label={label}
        aria-pressed={listening}
      >
        <Icon name={speaking ? "stop" : blocked ? "micOff" : "mic"} size={44} strokeWidth={1.6} />
      </button>
    </div>
  );
}
