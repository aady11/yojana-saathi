/**
 * eligibility.js — the whole decision engine, in the browser.
 *
 * A rule can PASS, CHECK or FAIL. A scheme is:
 *   ELIGIBLE      when every rule passes
 *   CHECK         when at least one rule is uncertain (and none fail)
 *   NOT_MATCHING  when any rule fails
 *
 * The engine deliberately understands ranges for age and income, so a person
 * who chose an age group or an income band is never given a false "yes".
 * This is simplified demo logic — not an official determination.
 */

import {
  INCOME_BANDS,
  getOption,
  ageRangeLabel,
} from "./lexicon.js";

export const ELIGIBLE = "ELIGIBLE";
export const CHECK = "CHECK";
export const NOT_MATCHING = "NOT_MATCHING";

const PASS = "pass";
const UNSURE = "check";
const FAIL = "fail";

function localiseOption(group, id) {
  const option = getOption(group, id);
  if (!option) return { en: id, hi: id };
  return option.label;
}

function joinLabels(group, ids, lang) {
  return ids.map((id) => localiseOption(group, id)[lang]).join(lang === "hi" ? " या " : " or ");
}

function describeAgeRule(scheme, lang) {
  const { minAge = 0, maxAge = 99 } = scheme.rules || {};
  const noLower = !minAge || minAge <= 0;
  const noUpper = !maxAge || maxAge >= 99;
  if (noLower && noUpper) return lang === "hi" ? "कोई भी उम्र" : "any age";
  if (noUpper) {
    return lang === "hi" ? `${minAge} वर्ष या अधिक` : `${minAge} or above`;
  }
  if (noLower) {
    return lang === "hi" ? `${maxAge} वर्ष तक` : `up to ${maxAge}`;
  }
  return lang === "hi" ? `${minAge}–${maxAge} वर्ष` : `${minAge}–${maxAge}`;
}

function describeIncomeRule(limit, lang) {
  return lang === "hi" ? `₹${limit} लाख` : `₹${limit} lakh`;
}

function ageRangeOf(profile) {
  if (!profile) return null;
  if (profile.age != null) {
    const numeric = Number(profile.age);
    if (Number.isFinite(numeric)) return [numeric, numeric];
  }
  if (Array.isArray(profile.ageRange) && profile.ageRange.length === 2) {
    return [Number(profile.ageRange[0]), Number(profile.ageRange[1])];
  }
  return null;
}

function checkOccupation(scheme, profile) {
  const rule = scheme.rules?.occupations ?? "any";
  if (rule === "any") return { outcome: PASS };
  if (!profile?.occupation) {
    return {
      outcome: UNSURE,
      reason: {
        en: `Occupation not answered; this scheme is for ${joinLabels("occupation", rule, "en")}.`,
        hi: `पेशा नहीं बताया; यह योजना ${joinLabels("occupation", rule, "hi")} के लिए है।`,
      },
      rule: "occupation",
    };
  }
  if (rule.includes(profile.occupation)) return { outcome: PASS };
  return {
    outcome: FAIL,
    reason: {
      en: `Open to ${joinLabels("occupation", rule, "en")} only.`,
      hi: `केवल ${joinLabels("occupation", rule, "hi")} के लिए है।`,
    },
    rule: "occupation",
  };
}

function checkAge(scheme, profile) {
  const min = Number(scheme.rules?.minAge ?? 0);
  const max = Number(scheme.rules?.maxAge ?? 99);
  const range = ageRangeOf(profile);
  if (!range) {
    return {
      outcome: UNSURE,
      reason: {
        en: `Age not answered; this scheme needs ${describeAgeRule(scheme, "en")}.`,
        hi: `उम्र नहीं बताई; इस योजना के लिए ${describeAgeRule(scheme, "hi")} ज़रूरी है।`,
      },
      rule: "age",
    };
  }
  const [low, high] = range;
  if (low >= min && high <= max) return { outcome: PASS };
  if (high < min || low > max) {
    return {
      outcome: FAIL,
      reason: {
        en: `Age must be ${describeAgeRule(scheme, "en")}.`,
        hi: `उम्र ${describeAgeRule(scheme, "hi")} होनी चाहिए।`,
      },
      rule: "age",
    };
  }
  return {
    outcome: UNSURE,
    reason: {
      en: `Your age group may fall outside ${describeAgeRule(scheme, "en")}.`,
      hi: `आपका आयु समूह ${describeAgeRule(scheme, "hi")} से बाहर हो सकता है।`,
    },
    rule: "age",
  };
}

function checkGender(scheme, profile) {
  const rule = scheme.rules?.gender ?? "any";
  if (rule === "any") return { outcome: PASS };
  if (!profile?.gender) {
    return {
      outcome: UNSURE,
      reason: {
        en: "Gender not answered, so this rule cannot be checked.",
        hi: "लिंग नहीं बताया, इसलिए यह नियम जाँचा नहीं जा सका।",
      },
      rule: "gender",
    };
  }
  if (profile.gender === "prefer") {
    return {
      outcome: UNSURE,
      reason: {
        en: "You chose not to say, so the gender rule cannot be checked.",
        hi: "आपने लिंग नहीं बताया, इसलिए लिंग नियम जाँचा नहीं जा सका।",
      },
      rule: "gender",
    };
  }
  if (rule.includes(profile.gender)) return { outcome: PASS };
  return {
    outcome: FAIL,
    reason: {
      en: `Open to ${joinLabels("gender", rule, "en")} applicants only.`,
      hi: `केवल ${joinLabels("gender", rule, "hi")} आवेदकों के लिए है।`,
    },
    rule: "gender",
  };
}

function checkCategory(scheme, profile) {
  const rule = scheme.rules?.category ?? "any";
  if (rule === "any") return { outcome: PASS };
  if (!profile?.category) {
    return {
      outcome: UNSURE,
      reason: {
        en: `Category not answered; this scheme is for ${joinLabels("category", rule, "en")}.`,
        hi: `वर्ग नहीं बताया; यह योजना ${joinLabels("category", rule, "hi")} के लिए है।`,
      },
      rule: "category",
    };
  }
  if (rule.includes(profile.category)) return { outcome: PASS };
  return {
    outcome: FAIL,
    reason: {
      en: `Open to ${joinLabels("category", rule, "en")} applicants only.`,
      hi: `केवल ${joinLabels("category", rule, "hi")} आवेदकों के लिए है।`,
    },
    rule: "category",
  };
}

function checkIncome(scheme, profile) {
  const limit = scheme.rules?.maxIncomeLakh;
  if (limit == null) return { outcome: PASS };
  const band = INCOME_BANDS.find((item) => item.id === profile?.income);
  if (!band) {
    return {
      outcome: UNSURE,
      reason: {
        en: `Income not answered; the limit is ${describeIncomeRule(limit, "en")}.`,
        hi: `आय नहीं बताई; सीमा ${describeIncomeRule(limit, "hi")} है।`,
      },
      rule: "income",
    };
  }

  // The open-ended "above 3.5" band is above every numeric limit in this demo.
  if (band.above) {
    return {
      outcome: FAIL,
      reason: {
        en: `Family income must be under ${describeIncomeRule(limit, "en")}.`,
        hi: `परिवार की आय ${describeIncomeRule(limit, "hi")} से कम होनी चाहिए।`,
      },
      rule: "income",
    };
  }
  if (band.maxLakh <= limit) return { outcome: PASS };
  if (band.minLakh > limit) {
    return {
      outcome: FAIL,
      reason: {
        en: `Family income must be under ${describeIncomeRule(limit, "en")}.`,
        hi: `परिवार की आय ${describeIncomeRule(limit, "hi")} से कम होनी चाहिए।`,
      },
      rule: "income",
    };
  }
  return {
    outcome: UNSURE,
    reason: {
      en: `Your income band may cross the ${describeIncomeRule(limit, "en")} limit.`,
      hi: `आपकी आय श्रेणी ${describeIncomeRule(limit, "hi")} की सीमा से आगे हो सकती है।`,
    },
    rule: "income",
  };
}

export const RULES = [
  checkOccupation,
  checkAge,
  checkGender,
  checkCategory,
  checkIncome,
];

/**
 * Evaluate a single scheme. Always returns a plain object; never throws on a
 * partially filled profile.
 */
export function evaluateScheme(scheme, profile) {
  const checks = RULES.map((rule) => rule(scheme, profile));
  const failures = checks.filter((item) => item.outcome === FAIL);
  const uncertain = checks.filter((item) => item.outcome === UNSURE);

  const failedRules = failures.map((item) => ({
    rule: item.rule,
    label: item.reason,
  }));
  const checkRules = uncertain.map((item) => ({
    rule: item.rule,
    label: item.reason,
  }));

  let status = ELIGIBLE;
  if (failures.length > 0) status = NOT_MATCHING;
  else if (uncertain.length > 0) status = CHECK;

  let reason;
  if (status === ELIGIBLE) {
    reason = {
      en: "Your answers match all the simplified rules.",
      hi: "आपके उत्तर सभी सरल नियमों से मेल खाते हैं।",
    };
  } else if (status === CHECK) {
    reason = uncertain[0].reason;
  } else {
    reason = failures[0].reason;
  }

  return {
    id: scheme.id,
    scheme,
    status,
    reason,
    failedRules,
    checkRules,
    /** One-line detail used under Not matching. */
    failedOneLine: failedRules.map((item) => item.label),
  };
}

/**
 * Evaluate every scheme and put Eligible first, then Check, then Not matching.
 * The order inside a group follows the (deliberately short) sample data list.
 */
export function evaluateSchemes(schemes, profile) {
  const order = { [ELIGIBLE]: 0, [CHECK]: 1, [NOT_MATCHING]: 2 };
  return schemes
    .map((scheme) => evaluateScheme(scheme, profile))
    .sort((a, b) => order[a.status] - order[b.status]);
}

export function countResults(results) {
  return results.reduce(
    (counts, result) => {
      if (result.status === ELIGIBLE) counts.eligible += 1;
      else if (result.status === CHECK) counts.check += 1;
      else counts.notMatching += 1;
      return counts;
    },
    { eligible: 0, check: 0, notMatching: 0 }
  );
}

/** The first strong recommendation: eligible, else a check-worthy scheme. */
export function pickTopResult(results) {
  return (
    results.find((item) => item.status === ELIGIBLE) ||
    results.find((item) => item.status === CHECK) ||
    null
  );
}

/** Human readable profile snapshot used in the Bolo results card. */
export function describeProfile(profile, lang) {
  const parts = [];
  if (profile?.occupation) {
    parts.push(localiseOption("occupation", profile.occupation)[lang]);
  }
  if (profile?.age != null) {
    parts.push(lang === "hi" ? `${profile.age} वर्ष` : `${profile.age} years`);
  } else if (profile?.ageRange) {
    parts.push(ageRangeLabel(profile.ageRange, lang));
  }
  if (profile?.income) {
    const band = INCOME_BANDS.find((item) => item.id === profile.income);
    if (band) parts.push(band.label[lang]);
  }
  if (profile?.gender && profile.gender !== "prefer") {
    parts.push(localiseOption("gender", profile.gender)[lang]);
  }
  if (profile?.category) {
    parts.push(localiseOption("category", profile.category)[lang]);
  }
  return parts;
}
