/**
 * storage.js — the only persistence in Yojana Saathi.
 *
 * Only four things are remembered, all in localStorage and all wrapped in
 * try/catch (private browsing, blocked storage and quota errors must not break
 * the app):
 *   ys.lang    — "hi" or "en"
 *   ys.profile — the five simple profile answers
 *   ys.scheme  — the chosen scheme id
 *   ys.docs    — { [schemeId]: ["aadhaar", ...] } ticked documents
 *
 * There is no server, cookie, session or analytics call in this project.
 */

export const STORAGE_KEYS = {
  lang: "ys.lang",
  profile: "ys.profile",
  scheme: "ys.scheme",
  docs: "ys.docs",
};

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function removeKey(key) {
  try {
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function loadLanguage() {
  const value = readJson(STORAGE_KEYS.lang, null);
  return value === "hi" || value === "en" ? value : null;
}

export function saveLanguage(language) {
  if (language !== "hi" && language !== "en") return false;
  return writeJson(STORAGE_KEYS.lang, language);
}

export function loadProfile() {
  const value = readJson(STORAGE_KEYS.profile, null);
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

export function saveProfile(profile) {
  if (!profile || typeof profile !== "object") return false;
  return writeJson(STORAGE_KEYS.profile, profile);
}

export function loadChosenScheme() {
  const value = readJson(STORAGE_KEYS.scheme, null);
  return typeof value === "string" ? value : null;
}

export function saveChosenScheme(schemeId) {
  if (!schemeId) return removeKey(STORAGE_KEYS.scheme);
  return writeJson(STORAGE_KEYS.scheme, schemeId);
}

export function loadTickedDocs() {
  const value = readJson(STORAGE_KEYS.docs, {});
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const clean = {};
  for (const [schemeId, docs] of Object.entries(value)) {
    if (typeof schemeId === "string" && Array.isArray(docs)) {
      clean[schemeId] = docs.filter((item) => typeof item === "string");
    }
  }
  return clean;
}

export function saveTickedDocs(map) {
  if (!map || typeof map !== "object") return false;
  return writeJson(STORAGE_KEYS.docs, map);
}

export function hasSavedData() {
  try {
    return Object.values(STORAGE_KEYS).some(
      (key) => window.localStorage.getItem(key) != null
    );
  } catch {
    return false;
  }
}

/** Used by the header menu's "Delete my data" confirmation. */
export function deleteAllYojanaData() {
  Object.values(STORAGE_KEYS).forEach((key) => removeKey(key));
  return true;
}
