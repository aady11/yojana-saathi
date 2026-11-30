/**
 * Icons.jsx — original, hand-drawn line icons.
 * No icon font, no emoji, no external image. Everything is inline SVG with
 * currentColor so the palette stays under our control.
 */

const PATHS = {
  mic: (
    <>
      <rect x="9" y="2.8" width="6" height="11" rx="3" />
      <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0" />
      <path d="M12 18v3M8.5 21h7" />
    </>
  ),
  micOff: (
    <>
      <path d="M9 5.2V5a3 3 0 0 1 6 0v5.2" />
      <path d="M9 8.6v2.9a3 3 0 0 0 4.9 2.4" />
      <path d="M5.5 11.5a6.5 6.5 0 0 0 10.1 5.4" />
      <path d="M18.5 11.5v.4M12 18v3M8.5 21h7" />
      <path d="M3.5 3.5l17 17" />
    </>
  ),
  stop: <rect x="6.5" y="6.5" width="11" height="11" rx="2.2" />,
  play: <path d="M8 5.5l10 6.5-10 6.5z" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  check: <path d="M4.5 12.5l5 5 10-11" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  speaker: (
    <>
      <path d="M4 10v4h3.5L13 18V6L7.5 10H4z" />
      <path d="M16.2 9a4.5 4.5 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" />
    </>
  ),
  paper: (
    <>
      <path d="M6.5 2.8h7l4 4V21h-11z" />
      <path d="M13.5 2.8v4h4M9.4 11h5.2M9.4 14.2h5.2M9.4 17.4h3.2" />
    </>
  ),
  file: (
    <>
      <path d="M7 3h6.5L18 7.5V21H7z" />
      <path d="M13.5 3v4.5H18M10 12h5M10 15.5h5" />
    </>
  ),
  papers: (
    <>
      <path d="M8 3h7l3.5 3.5V18H8z" />
      <path d="M15 3v3.5h3.5" />
      <path d="M5.2 6.5V21H16" />
      <path d="M10.8 9.5h4.4M10.8 13h4.4" />
    </>
  ),
  shield: (
    <>
      <path d="M12 2.8l7 2.7v5.8c0 4.4-3 8-7 9.9-4-1.9-7-5.5-7-9.9V5.5z" />
      <path d="M9.2 11.8l2 2 3.8-4.2" />
    </>
  ),
  shieldAlert: (
    <>
      <path d="M12 2.8l7 2.7v5.8c0 4.4-3 8-7 9.9-4-1.9-7-5.5-7-9.9V5.5z" />
      <path d="M12 8v4.7M12 15.7v.2" />
    </>
  ),
  shieldQuestion: (
    <>
      <path d="M12 2.8l7 2.7v5.8c0 4.4-3 8-7 9.9-4-1.9-7-5.5-7-9.9V5.5z" />
      <path d="M9.7 9.3a2.4 2.4 0 1 1 3.5 2.2c-.8.4-1.2 1-1.2 1.8v.4M12 16.5v.2" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="8.7" />
      <path d="M3.5 12h17M12 3.3c2.4 2.4 3.7 5.4 3.7 8.7s-1.3 6.3-3.7 8.7c-2.4-2.4-3.7-5.4-3.7-8.7S9.6 5.7 12 3.3z" />
    </>
  ),
  arrowRight: <path d="M4.5 12h15M14 6.5l5.5 5.5L14 17.5" />,
  arrowLeft: <path d="M19.5 12h-15M10 6.5L4.5 12l5.5 5.5" />,
  arrowUpRight: <path d="M7 17L17 7M8 7h9v9" />,
  chevronDown: <path d="M6 9l6 6 6-6" />,
  chevronRight: <path d="M9 6l6 6-6 6" />,
  external: (
    <>
      <path d="M14 4h6v6M20 4l-8.5 8.5" />
      <path d="M19 14v5.5H4.5V5H10" />
    </>
  ),
  search: (
    <>
      <circle cx="10.8" cy="10.8" r="6.3" />
      <path d="M15.5 15.5L21 21" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 11a8 8 0 1 0-1.8 6.1" />
      <path d="M20 4.5V11h-6.4" />
    </>
  ),
  trash: (
    <>
      <path d="M4.5 6.5h15M9 6.5V4h6v2.5" />
      <path d="M6.5 6.5L7.7 21h8.6l1.2-14.5M10 10v7M14 10v7" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.7" />
      <path d="M12 11v5.2M12 7.8v.2" />
    </>
  ),
  alert: (
    <>
      <path d="M12 3.2l9.2 16.2H2.8z" />
      <path d="M12 9v4.4M12 16.5v.2" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="8.7" />
      <path d="M9.6 9.2a2.5 2.5 0 1 1 3.7 2.3c-.8.4-1.3 1-1.3 1.9v.4M12 16.6v.2" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8.3" r="3.7" />
      <path d="M4.8 20.2c.6-3.7 3.5-5.8 7.2-5.8s6.6 2.1 7.2 5.8" />
    </>
  ),
  child: (
    <>
      <circle cx="12" cy="7.5" r="3" />
      <path d="M6.5 20.5c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5M9 13.5l-1.5 3M15 13.5l1.5 3" />
    </>
  ),
  eyeOff: (
    <>
      <path d="M3.5 3.5l17 17" />
      <path d="M10.1 5.4A10.4 10.4 0 0 1 12 5.2c4.4 0 7.7 3 9 6.8a11.6 11.6 0 0 1-2.4 3.5" />
      <path d="M6.3 7.3A11.4 11.4 0 0 0 3 12c1.3 3.8 4.6 6.8 9 6.8 1.4 0 2.7-.3 3.9-.8" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </>
  ),
  layers: (
    <>
      <path d="M12 3l9 5-9 5-9-5z" />
      <path d="M3 12l9 5 9-5M3 16l9 5 9-5" />
    </>
  ),
  book: (
    <>
      <path d="M12 6.2C9.8 4.7 6.7 4.3 3.5 4.7v13.6c3.2-.4 6.3 0 8.5 1.5 2.2-1.5 5.3-1.9 8.5-1.5V4.7c-3.2-.4-6.3 0-8.5 1.5z" />
      <path d="M12 6.2V20" />
    </>
  ),
  graduation: (
    <>
      <path d="M2.8 9L12 4.5 21.2 9 12 13.5z" />
      <path d="M6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5M21.2 9v5" />
    </>
  ),
  sprout: (
    <>
      <path d="M12 21v-8.2" />
      <path d="M12 12.8C12 9 9.4 6.2 5.5 6.2c0 4 2.6 6.6 6.5 6.6z" />
      <path d="M12 15.2c0-3.2 2.3-5.6 6-5.6 0 3.5-2.4 5.6-6 5.6z" />
      <path d="M8.5 21h7" />
    </>
  ),
  shop: (
    <>
      <path d="M3.5 9.5V21h17V9.5" />
      <path d="M2.5 9.5L5 3.5h14l2.5 6z" />
      <path d="M9 21v-6h6v6" />
      <path d="M2.5 9.5c0 1.5 1.2 2.5 2.7 2.5s2.6-1 2.6-2.5c0 1.5 1.2 2.5 2.7 2.5S13 11 13 9.5c0 1.5 1.2 2.5 2.7 2.5s2.6-1 2.6-2.5c0 1.5 1.2 2.5 2.6 2.5s2.6-1 2.6-2.5" transform="translate(-1.5 0)" />
    </>
  ),
  tools: (
    <>
      <path d="M4 20l7.2-7.2" />
      <path d="M12.2 11.8a4.5 4.5 0 0 1 6.4-6.4l-2.5 2.5 1.6 1.6 2.5-2.5a4.5 4.5 0 0 1-6.4 6.4L8.2 19.2a1.7 1.7 0 0 1-2.4-2.4z" />
    </>
  ),
  helmet: (
    <>
      <path d="M3.5 16.5v-2a8.5 8.5 0 0 1 17 0v2z" />
      <path d="M8.5 8v8.5M15.5 8v8.5M2.5 16.5h19M6 19.5h12" />
    </>
  ),
  rupee: (
    <>
      <path d="M6.5 3.5h11M6.5 8h11" />
      <path d="M6.5 8c5.4 0 5.4 7.4 0 7.4" />
      <path d="M14 8l-7.5 8.8V20l8-9.4" />
    </>
  ),
  heart: (
    <path d="M12 20s-8-4.8-8-10a4.3 4.3 0 0 1 8-2.3A4.3 4.3 0 0 1 20 10c0 5.2-8 10-8 10z" />
  ),
  flame: (
    <>
      <path d="M12 21c3.6 0 6.5-2.4 6.5-5.9 0-4.5-4-6.4-4-10.6-2.2.9-3.2 2.6-3.2 4.5 0 1 .3 1.8.8 2.6-1.2-.4-2-1.2-2.4-2.4-1.4 1.4-2.4 3.3-2.4 5.4C7.3 18 9.4 21 12 21z" />
      <path d="M10.5 21c-1.3-.8-2-2-2-3.4 0-2 1.7-2.9 1.7-4.6 1.1.6 2.2 2 2.2 3.7 0 1.1-.4 2-.8 2.6" />
    </>
  ),
  umbrella: (
    <>
      <path d="M3 12a9 9 0 0 1 18 0z" />
      <path d="M12 12v6.5a2.5 2.5 0 0 0 5 0" />
    </>
  ),
  idCard: (
    <>
      <rect x="2.8" y="5" width="18.4" height="14" rx="2.3" />
      <circle cx="8.4" cy="11" r="2" />
      <path d="M5.3 16.2c.4-1.7 1.6-2.6 3.1-2.6s2.7.9 3.1 2.6M14 10h4.2M14 13.5h4.2" />
    </>
  ),
  link: (
    <>
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1.5 1.5" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1.5-1.5" />
    </>
  ),
  clipboard: (
    <>
      <rect x="5" y="4.5" width="14" height="16.5" rx="2" />
      <path d="M9 4.5V3h6v1.5M8.8 9.5h6.4M8.8 13h6.4M8.8 16.5h4" />
    </>
  ),
  paste: (
    <>
      <path d="M8.5 5H6a1.8 1.8 0 0 0-1.8 1.8V20A1.8 1.8 0 0 0 6 21.8h9.5" />
      <path d="M9 3h5.5v4H9zM12 15h9M18 12l3 3-3 3" />
      <path d="M15 11.4V7.5h6v7.5" />
    </>
  ),
  lock: (
    <>
      <rect x="4.5" y="10" width="15" height="11" rx="2.2" />
      <path d="M8 10V7.7a4 4 0 0 1 8 0V10M12 14.5v2.3" />
    </>
  ),
  wifiOff: (
    <>
      <path d="M3.5 3.5l17 17" />
      <path d="M5 12.5a11 11 0 0 1 3.3-2M12 18.8v.2" />
      <path d="M3.5 9a16 16 0 0 1 5-2.9M15 6.7a16 16 0 0 1 5.5 2.3M7.5 15.2a7 7 0 0 1 2-1.1" />
    </>
  ),
  spark: (
    <>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
      <path d="M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18" />
      <circle cx="12" cy="12" r="2.2" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
};

export default function Icon({ name, size = 24, strokeWidth = 1.7, className = "" }) {
  const content = PATHS[name] || PATHS.info;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {content}
    </svg>
  );
}

/** A doorway/arch mark: a place to enter, with a small saffron sun. */
export function LogoMark({ size = 36, className = "" }) {
  return (
    <svg
      viewBox="0 0 40 40"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="12" fill="var(--ink)" />
      <path
        d="M10 30V18.5C10 13 14.5 8.5 20 8.5S30 13 30 18.5V30"
        fill="none"
        stroke="var(--saffron)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M16 30V19.5C16 17.3 17.8 15.5 20 15.5S24 17.3 24 19.5V30"
        fill="none"
        stroke="var(--cream)"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path d="M8 30h24" stroke="var(--cream)" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="20" cy="19.5" r="1.2" fill="var(--saffron)" />
    </svg>
  );
}

/** The thin jaali band is allowed only in the header. */
export function JaaliBand() {
  return (
    <div className="jaali-band" aria-hidden="true">
      <svg viewBox="0 0 420 26" preserveAspectRatio="none">
        <defs>
          <pattern id="ys-jaali" width="34" height="26" patternUnits="userSpaceOnUse">
            <path
              d="M0 26V14C0 6 7.6 0 17 0s17 6 17 14v12"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.8"
            />
            <path d="M17 26V15" fill="none" stroke="currentColor" strokeWidth="0.7" />
            <path
              d="M8.5 26V16.5C8.5 12 12.3 8.2 17 8.2s8.5 3.8 8.5 8.3V26"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.6"
            />
            <circle cx="17" cy="5.2" r="1.4" fill="none" stroke="currentColor" strokeWidth="0.6" />
            <path d="M-17 26V14C-17 6 -9.4 0 0 0M34 26V14C34 6 41.6 0 51 0" fill="none" stroke="currentColor" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="420" height="26" fill="url(#ys-jaali)" />
      </svg>
    </div>
  );
}
