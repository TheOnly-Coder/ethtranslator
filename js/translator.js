// ============================================================
// Eth Translator - English <-> the language of Eth
//
// Rules of Eth (applied to each word's letter core):
//   1. ends in "e"        -> append "th"        (make -> maketh, the -> theth)
//   2. plural (ends "s")  -> drop the s, encode the stem, put the s back
//                            (Things -> Thingeths, dogs -> dogeths)
//   3. otherwise          -> append "eth"       (dog -> dogeth, cat -> cateth)
//
// Reverse is ambiguous in one spot: a stem ending in a vowel + "e"
// looks the same after encoding as a consonant stem + "eth" (e.g. both
// "make" and "mak" would encode to "maketh"). We resolve the common
// cases with a reverse map built from a 10k English word list, then
// fall back to rule-based heuristics for unknown words.
// ============================================================

const T = {};

// common words ending in "s" that are NOT plurals - skip the s-rule
// (covers the auxiliary / 3rd-person verbs that would otherwise shed their s
//  and produce nonsense stems like "haeths")
const NON_PLURAL_S = new Set([
  'is', 'as', 'his', 'this', 'thus', 'us', 'was', 'gas', 'bus', 'yes', 'plus',
  'minus', 'atlas', 'boss', 'cross', 'dress', 'class', 'glass', 'grass', 'loss',
  'miss', 'kiss', 'less', 'mass', 'mess', 'pass', 'stress', 'press', 'address',
  'across', 'axis', 'basis', 'crisis', 'analysis', 'thesis', 'oasis', 'tennis',
  'canvas', 'perhaps', 'unless', 'towards', 'always', 'news', 'lens', 'hers',
  'ours', 'yours', 'its', 'chaos', 'campus', 'bonus', 'status', 'focus', 'virus',
  'octopus', 'census', 'corpus', 'genus', 'opposite', 'subtle', 'nimbus', 'radius',
  'has', 'goes', 'does', 'says',
]);

function capsInfo(word) {
  const hasUpper = /[A-Z]/.test(word);
  const allUpper = hasUpper && word.length > 1 && word === word.toUpperCase();
  const firstUpper = hasUpper && !allUpper && /^[A-Z]/.test(word);
  return { allUpper, firstUpper };
}

function restoreCaps(s, caps) {
  if (caps.allUpper) return s.toUpperCase();
  if (caps.firstUpper) return s.charAt(0).toUpperCase() + s.slice(1);
  return s;
}

function isPlural(w) {
  if (w.length < 2) return false;
  if (!w.endsWith('s')) return false;
  if (w.endsWith('ss')) return false;
  if (NON_PLURAL_S.has(w)) return false;
  return true;
}

// lowercase encode (used for both output and building the reverse map)
function encodeLower(word) {
  let core = word;
  let pluralS = '';
  if (isPlural(word)) { pluralS = 's'; core = word.slice(0, -1); }
  let enc;
  if (core.endsWith('e')) enc = core + 'th';
  else enc = core + 'eth';
  return enc + pluralS;
}

function encodeCore(word) {
  return restoreCaps(encodeLower(word.toLowerCase()), capsInfo(word));
}

// pick the most plausible original stem when reversing
function pickStem(stripped, plural) {
  const sSuffix = plural ? 's' : '';
  const cand1 = stripped + sSuffix;          // assume normal rule (no e-stem)
  const cand2 = stripped + 'e' + sSuffix;    // assume e-rule (stem ended in e)
  if (T.reverseMap) {
    if (T.reverseMap.size) {
      // perfect hit: the whole Eth word maps back via the reverse map (handled
      // by caller); here we only disambiguate the stem itself
    }
  }
  if (T.dict) {
    if (T.dict.has(cand1) && !T.dict.has(cand2)) return cand1;
    if (T.dict.has(cand2) && !T.dict.has(cand1)) return cand2;
    if (T.dict.has(cand1) && T.dict.has(cand2)) return cand1; // both real - prefer shorter
  }
  // heuristic for unknowns: a lone consonant after a vowel often signals silent-e
  if (/^[b-df-hj-np-tv-z]*[aeiou][b-df-hj-np-tv-z]$/.test(stripped)) return cand2;
  return cand1;
}

function decodeCore(word) {
  const caps = capsInfo(word);
  const lower = word.toLowerCase();

  // 1. perfect reverse-map hit (common words - unambiguous)
  if (T.reverseMap && T.reverseMap.has(lower)) {
    return restoreCaps(T.reverseMap.get(lower), caps);
  }

  // 2. plural: ...eths  -> strip eths, decide whether stem had a trailing e
  if (lower.length > 4 && lower.endsWith('eths')) {
    const stem = lower.slice(0, -4);
    return restoreCaps(pickStem(stem, true), caps);
  }
  // 3. normal/e-rule: ...eth -> strip eth, same disambiguation
  if (lower.length > 3 && lower.endsWith('eth')) {
    const stem = lower.slice(0, -3);
    return restoreCaps(pickStem(stem, false), caps);
  }
  // 4. a bare "th" suffix only arises from plain English words ending in th
  //    (e.g. "with"); leave them untouched rather than risk "withe"
  return word;
}

// transform every word in text, leaving punctuation/whitespace intact
function translate(text, direction) {
  if (!text) return '';
  const fn = direction === 'toEth' ? encodeCore : decodeCore;
  return text.replace(/[A-Za-z][A-Za-z'\-]*[A-Za-z]|[A-Za-z]/g, fn);
}

// ---------- word list + reverse map ----------
T.dict = null;
T.reverseMap = null;

// naive English pluralizer (good enough to cover common -s/-es/-ies words
// so plurals not present in the word list still reverse correctly)
function pluralize(w) {
  if (/[sxz]$/.test(w) || /sh$|ch$/.test(w)) return w + 'es';
  if (/[^aeiou]y$/.test(w)) return w.slice(0, -1) + 'ies';
  return w + 's';
}

export async function loadDictionary(onProgress) {
  if (T.dict) return;
  try {
    const res = await fetch('./words.txt');
    if (!res.ok) throw new Error(res.status);
    const txt = await res.text();
    const words = txt.toLowerCase().split(/\s+/).filter(Boolean);
    T.dict = new Set(words);
    // frequency-sorted file: earliest = most common -> on collision, common wins
    const map = new Map();
    for (const w of words) {
      const e = encodeLower(w);
      if (!map.has(e)) map.set(e, w);
    }
    // also map each word's plural -> its Eth encoding, so plurals missing from
    // the list (apples, foxes, cities...) still reverse to the right word
    for (const w of words) {
      const p = pluralize(w);
      const e = encodeLower(p);
      if (!map.has(e)) map.set(e, p);
    }
    T.reverseMap = map;
    if (onProgress) onProgress(T.dict.size);
  } catch (e) {
    T.dict = null;
    T.reverseMap = null;
    if (onProgress) onProgress(0);
  }
}

export { translate, encodeCore, decodeCore, capsInfo };
