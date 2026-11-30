/**
 * Chrome.jsx — persistent shell pieces.
 * Header (jaali band lives only here), language switch, tab bar, footer and
 * the bilingual first-launch language gate.
 */

import Icon, { JaaliBand, LogoMark } from "./Icons.jsx";
import { COPY, DEMO_DISCLAIMER_EN, getCopy } from "../i18n.js";

export function Header({ lang, onLanguageChange, onOpenMenu }) {
  const copy = getCopy(lang);
  return (
    <header className="header">
      <JaaliBand />
      <div className="header-inner">
        <div className="brand">
          <LogoMark size={36} className="logo-mark" />
          <div className="grow">
            <div className="brand-name">{copy.appName}</div>
            <span className="brand-sub">{copy.appSub}</span>
          </div>
        </div>

        <div className="lang-switch" role="group" aria-label={copy.switchLanguage}>
          <button
            type="button"
            aria-pressed={lang === "hi"}
            aria-label={copy.hindi}
            lang="hi"
            onClick={() => onLanguageChange("hi")}
          >
            हिंदी
          </button>
          <button
            type="button"
            aria-pressed={lang === "en"}
            aria-label={copy.english}
            lang="en"
            onClick={() => onLanguageChange("en")}
          >
            EN
          </button>
        </div>

        <button
          type="button"
          className="menu-button"
          aria-label={copy.openMenu}
          aria-haspopup="dialog"
          onClick={onOpenMenu}
        >
          <Icon name="menu" size={22} />
        </button>
      </div>
      <p className="demo-strip" title={DEMO_DISCLAIMER_EN}>
        <Icon name="info" size={12} />
        <span>{DEMO_DISCLAIMER_EN}</span>
      </p>
    </header>
  );
}

const TABS = [
  { id: "bolo", icon: "mic", label: "tabBolo", aria: "tabBoloAria" },
  { id: "papers", icon: "papers", label: "tabPapers", aria: "tabPapersAria" },
  { id: "safelink", icon: "shield", label: "tabSafe", aria: "tabSafeAria" },
];

export function TabBar({ tab, onChange, lang }) {
  const copy = COPY[lang] || COPY.en;
  return (
    <nav className="tabbar" aria-label={lang === "hi" ? "मुख्य टैब" : "Main tabs"}>
      {TABS.map((item) => (
        <button
          key={item.id}
          type="button"
          className={`tab${tab === item.id ? " is-active" : ""}`}
          onClick={() => onChange(item.id)}
          aria-current={tab === item.id ? "page" : undefined}
          aria-label={copy[item.aria]}
        >
          <Icon name={item.icon} size={22} strokeWidth={tab === item.id ? 1.9 : 1.6} />
          <span>{copy[item.label]}</span>
        </button>
      ))}
    </nav>
  );
}

export function AppFooter({ lang }) {
  const copy = getCopy(lang);
  return (
    <footer className="app-footer">
      <span className="row">
        <Icon name="lock" size={13} />
        <span>{copy.footer}</span>
      </span>
      <span className="tiny">
        {lang === "hi" ? "Nothing is saved on a server." : copy.footerSub}
      </span>
    </footer>
  );
}

export function LanguageGate({ onChoose }) {
  return (
    <main className="gate" aria-labelledby="language-title">
      <div className="gate-top">
        <LogoMark size={54} className="gate-logo" />
        <p className="eyebrow">
          <Icon name="spark" size={13} />
          Yojana Saathi
        </p>
        <h1 className="gate-title" id="language-title">
          Choose your language
          <br />
          <span lang="hi">अपनी भाषा चुनें</span>
        </h1>
        <p className="gate-sub">
          {COPY.en.gateSub}
          <br />
          <span lang="hi">{COPY.hi.gateSub}</span>
        </p>
      </div>

      <div className="lang-cards" role="group" aria-label="Choose a language / भाषा चुनें">
        <button
          type="button"
          className="lang-card"
          lang="hi"
          onClick={() => onChoose("hi")}
          aria-label="हिन्दी — Hindi"
        >
          <span className="lang-card-mark" aria-hidden="true">
            अ
          </span>
          <span className="lang-card-copy">
            <span className="lang-card-title">हिन्दी</span>
            <span className="lang-card-sub">हिन्दी में आगे बढ़ें</span>
          </span>
          <Icon name="arrowRight" size={20} className="lang-card-arrow" />
        </button>

        <button
          type="button"
          className="lang-card"
          lang="en"
          onClick={() => onChoose("en")}
          aria-label="English"
        >
          <span className="lang-card-mark" aria-hidden="true">
            A
          </span>
          <span className="lang-card-copy">
            <span className="lang-card-title">English</span>
            <span className="lang-card-sub">Continue in English</span>
          </span>
          <Icon name="arrowRight" size={20} className="lang-card-arrow" />
        </button>
      </div>

      <p className="notice notice--soft">
        <Icon name="info" size={18} />
        <span>
          <strong>Demo data, simplified criteria, check the official portal.</strong>
          <br />
          नमूना जानकारी, सरल नियम — आधिकारिक पोर्टल पर जाँचें।
        </span>
      </p>

      <div className="gate-spacer" />

      <div className="gate-foot">
        <span>
          <strong>{COPY.en.gateFooter}</strong>
        </span>
        <span lang="hi">{COPY.hi.gateFooter}</span>
      </div>
    </main>
  );
}
