/**
 * safelink.js — a deliberately small, client-side hostname check.
 *
 * It does NOT load the webpage, contact the domain, or claim the site is safe.
 * It only looks at the text the person pasted:
 *   — is https used?
 *   — does the hostname end in .gov.in or .nic.in?
 *   — does another domain use tempting scheme words?
 *
 * The UI and the spoken result always add:
 *   "This is a simple check, not a guarantee."
 */

const GOVERNMENT_SUFFIXES = ["gov.in", "nic.in"];

const SCHEME_WORD_PATTERN =
  /(yojana|yojna|sarkari|sarkar|scheme|kisan|mudra|vishwakarma|ujjwala|scholarship|chatravriti|chhatravriti|pension|bima|beema|suraksha|jeevan|atal|subsidy|loan|rin|apply|registration|benefit|सरकार|योजना|छात्रवृत्ति|पेंशन|बीमा|ऋण|आवेदन)/i;

function isGovernmentHost(host) {
  return GOVERNMENT_SUFFIXES.some(
    (suffix) => host === suffix || host.endsWith(`.${suffix}`)
  );
}

/** A URL object is a forgiving parser, but a bare word is not a link. */
function parseLink(raw) {
  const input = String(raw || "").trim();
  if (!input) return { error: "empty" };

  const explicitProtocolMatch = input.match(/^([a-z][a-z0-9+.-]*):\/\//i);
  const explicitProtocol = explicitProtocolMatch
    ? explicitProtocolMatch[1].toLowerCase()
    : null;

  if (explicitProtocol && explicitProtocol !== "http" && explicitProtocol !== "https") {
    return { error: "invalid" };
  }

  const withProtocol = explicitProtocol ? input : `https://${input}`;
  let url;
  try {
    url = new URL(withProtocol);
  } catch {
    return { error: "invalid" };
  }

  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  if (!host || !host.includes(".")) return { error: "invalid" };

  return {
    input,
    host,
    protocol: url.protocol.replace(":", ""),
    explicitProtocol,
    path: url.pathname,
  };
}

/**
 * @param {string} raw
 * @returns {{
 *   status: "empty"|"invalid"|"official"|"unsafe",
 *   host: string,
 *   reason: string,
 *   assumedHttps: boolean,
 *   schemeWords: boolean
 * }}
 */
export function checkSafeLink(raw) {
  const parsed = parseLink(raw);
  if (parsed.error === "empty") {
    return {
      status: "empty",
      host: "",
      reason: "empty",
      assumedHttps: false,
      schemeWords: false,
    };
  }
  if (parsed.error === "invalid") {
    return {
      status: "invalid",
      host: "",
      reason: "invalid",
      assumedHttps: false,
      schemeWords: false,
    };
  }

  const { host, protocol, explicitProtocol } = parsed;
  const assumedHttps = explicitProtocol == null;
  const government = isGovernmentHost(host);
  const schemeWords = SCHEME_WORD_PATTERN.test(host);

  if (government && protocol !== "http") {
    return {
      status: "official",
      host,
      reason: "official",
      assumedHttps,
      schemeWords,
    };
  }

  if (protocol === "http") {
    return {
      status: "unsafe",
      host,
      reason: "no-https",
      assumedHttps: false,
      schemeWords,
    };
  }

  return {
    status: "unsafe",
    host,
    reason: schemeWords ? "lookalike" : "not-gov",
    assumedHttps,
    schemeWords,
  };
}

/** Spoken result. The disclaimer is appended every time, by design. */
export function spokenSafeLink(result, lang) {
  if (result.status === "official") {
    return lang === "hi"
      ? "सरकारी दिखती है। यह केवल सरल जाँच है, गारंटी नहीं।"
      : "Looks official. This is a simple check, not a guarantee.";
  }
  if (result.status === "unsafe") {
    return lang === "hi"
      ? "यह सरकारी साइट नहीं है। आधार या बैंक विवरण न डालें। यह केवल सरल जाँच है, गारंटी नहीं।"
      : "Not an official site. Do not enter Aadhaar or bank details. This is a simple check, not a guarantee.";
  }
  if (result.status === "invalid") {
    return lang === "hi"
      ? "यह लिंक जैसा नहीं दिखता। पूरा पता डालें। यह केवल सरल जाँच है, गारंटी नहीं।"
      : "That does not look like a link. Enter a full address. This is a simple check, not a guarantee.";
  }
  return lang === "hi"
    ? "कोई लिंक नहीं मिला। पहले लिंक डालें या पेस्ट करें।"
    : "No link was entered. Add or paste a link first.";
}
