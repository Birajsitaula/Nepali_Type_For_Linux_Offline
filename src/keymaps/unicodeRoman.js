// Nepali Unicode (Romanized / Phonetic) keystroke mapper.
// Supports natural multi-character phonetic sequences:
// k -> क, kh -> ख, ksh -> क्ष, ch -> च, chh -> छ, T/Th/D/Dh/N -> ट/ठ/ड/ढ/ण,
// aa/A -> आ/ा, ii/ee/I -> ई/ी, uu/oo/U -> ऊ/ू, ai/E -> ऐ/ै, au/ou/O -> औ/ौ,
// M -> ं, * -> ँ, H -> ः, / -> ् (explicit halant), . -> ।

import { getEnglishKeyTarget } from './english.js';
import {
  HALANT, SHORT_I_MATRA, LONG_II_MATRA, AA_MATRA, E_MATRA, AI_MATRA,
  U_MATRA, UU_MATRA, RI_MATRA, O_MATRA, AU_MATRA,
  isDevanagariConsonant
} from './preeti.js';

export const ROMAN_SINGLE_CONSONANTS = {
  'k': 'क',
  'q': 'क',
  'c': 'च',
  'g': 'ग',
  'j': 'ज',
  'z': 'ज',
  'T': 'ट',
  'D': 'ड',
  'N': 'ण',
  't': 'त',
  'd': 'द',
  'n': 'न',
  'p': 'प',
  'f': 'फ',
  'b': 'ब',
  'm': 'म',
  'y': 'य',
  'r': 'र',
  'l': 'ल',
  'v': 'व',
  'w': 'व',
  's': 'स',
  'S': 'ष',
  'h': 'ह',
  'C': 'छ',
  'G': 'घ',
  'J': 'झ',
  'K': 'ख',
  'P': 'फ',
  'B': 'भ',
  'V': 'व',
  'W': 'व',
  'X': 'क्ष',
  'Y': 'ञ',
  '<': 'ङ'
};

// Multi-character consonant upgrades from an active consonant token
const CONSONANT_UPGRADES = {
  'k+h': { out: 'ख', token: 'kh' },
  'k+s': { out: 'क्स', token: 'ks' },
  'ks+h': { out: 'क्ष', token: 'ksh' },
  'k+S': { out: 'क्ष', token: 'ksh' },
  'g+h': { out: 'घ', token: 'gh' },
  'g+y': { out: 'ग्य', token: 'gy' },
  'gy+n': { out: 'ज्ञ', token: 'gyn' },
  'G+y': { out: 'ज्ञ', token: 'Gy' },
  'j+h': { out: 'झ', token: 'jh' },
  'j+n': { out: 'ज्न', token: 'jn' },
  'jn+y': { out: 'ज्ञ', token: 'jny' },
  'c+h': { out: 'च', token: 'ch' },
  'ch+h': { out: 'छ', token: 'chh' },
  'T+h': { out: 'ठ', token: 'Th' },
  'D+h': { out: 'ढ', token: 'Dh' },
  't+h': { out: 'थ', token: 'th' },
  'd+h': { out: 'ध', token: 'dh' },
  'p+h': { out: 'फ', token: 'ph' },
  'b+h': { out: 'भ', token: 'bh' },
  's+h': { out: 'श', token: 'sh' },
  'sh+h': { out: 'ष', token: 'shh' },
  'S+h': { out: 'ष', token: 'Sh' },
  'n+g': { out: 'ङ', token: 'ng' },
  'y+n': { out: 'ञ', token: 'yn' }
};

const INDEPENDENT_VOWELS = {
  'a': 'अ',
  'A': 'आ',
  'i': 'इ',
  'I': 'ई',
  'u': 'उ',
  'U': 'ऊ',
  'e': 'ए',
  'E': 'ऐ',
  'o': 'ओ',
  'O': 'औ',
  'R': 'ऋ'
};

const DEPENDENT_MATRAS = {
  'a': '',
  'A': AA_MATRA,
  'i': SHORT_I_MATRA,
  'I': LONG_II_MATRA,
  'u': U_MATRA,
  'U': UU_MATRA,
  'e': E_MATRA,
  'E': AI_MATRA,
  'o': O_MATRA,
  'O': AU_MATRA,
  'R': RI_MATRA
};

const VOWEL_UPGRADES_INDEP = {
  'a+a': 'आ',
  'a+i': 'ऐ',
  'a+u': 'औ',
  'i+i': 'ई',
  'e+e': 'ई',
  'u+u': 'ऊ',
  'o+o': 'ऊ',
  'o+u': 'औ',
  'R+i': 'ऋ'
};

const VOWEL_UPGRADES_MATRA = {
  'a+a': AA_MATRA,
  'a+i': AI_MATRA,
  'a+u': AU_MATRA,
  'i+i': LONG_II_MATRA,
  'e+e': LONG_II_MATRA,
  'u+u': UU_MATRA,
  'o+o': UU_MATRA,
  'o+u': AU_MATRA,
  'R+i': RI_MATRA
};

const DIGITS_AND_SIGNS = {
  '0': '०',
  '1': '१',
  '2': '२',
  '3': '३',
  '4': '४',
  '5': '५',
  '6': '६',
  '7': '७',
  '8': '८',
  '9': '९',
  'M': 'ं',
  '*': 'ँ',
  'H': 'ः',
  '~': 'ॐ',
  '>': '॥',
  '=': '.',
  '/': HALANT
};

// Prefixes that can legitimately extend into another Devanagari character
const EXTENDABLE_PREFIXES = new Map([
  ['k', ['ख', 'क्स', 'क्ष']],
  ['ks', ['क्ष']],
  ['g', ['घ', 'ग्य', 'ज्ञ']],
  ['gy', ['ज्ञ']],
  ['G', ['ज्ञ']],
  ['j', ['झ', 'ज्ञ']],
  ['jn', ['ज्ञ']],
  ['c', ['च', 'छ']],
  ['ch', ['छ']],
  ['T', ['ठ']],
  ['D', ['ढ']],
  ['t', ['थ']],
  ['d', ['ध']],
  ['p', ['फ']],
  ['b', ['भ']],
  ['s', ['श', 'ष']],
  ['sh', ['ष']],
  ['n', ['ङ']],
  ['y', ['ञ']],
  ['a', ['आ', 'ऐ', 'औ', 'ा', 'ै', 'ौ']],
  ['i', ['ई', 'ी']],
  ['e', ['ई', 'ी']],
  ['u', ['ऊ', 'ू']],
  ['o', ['ऊ', 'औ', 'ू', 'ौ']]
]);

export class RomanizedComposer {
  constructor() {
    this.reset();
  }

  reset() {
    this.raw = '';
    this.text = '';
    this.mode = 'none'; // 'none' | 'consonant' | 'vowel'
    this.token = '';
    this.lastStart = 0;
    this.vowelAfterConsonant = false;
  }

  // Feed one ASCII keystroke and return updated text + active state
  pushChar(ch) {
    if (!ch || ch.length !== 1) return this.text;
    this.raw += ch;

    if (this.mode === 'consonant') {
      const upgradeKey = `${this.token}+${ch}`;
      if (CONSONANT_UPGRADES[upgradeKey]) {
        const { out, token } = CONSONANT_UPGRADES[upgradeKey];
        this.text = this.text.slice(0, this.lastStart) + out;
        this.token = token;
        return this.text;
      }

      if (ch in DEPENDENT_MATRAS) {
        const matra = DEPENDENT_MATRAS[ch];
        this.lastStart = this.text.length;
        this.text += matra;
        this.mode = 'vowel';
        this.token = ch;
        this.vowelAfterConsonant = true;
        return this.text;
      }

      if (ch === '/') {
        this.text += HALANT;
        this.mode = 'none';
        this.token = '';
        this.lastStart = this.text.length;
        return this.text;
      }

      if (ch in ROMAN_SINGLE_CONSONANTS) {
        const cons = ROMAN_SINGLE_CONSONANTS[ch];
        this.text += HALANT;
        this.lastStart = this.text.length;
        this.text += cons;
        this.mode = 'consonant';
        this.token = ch;
        return this.text;
      }

      // Fall through to signs/punctuation (clears consonant mode)
      this.mode = 'none';
      this.token = '';
    }

    if (this.mode === 'vowel') {
      const vKey = `${this.token}+${ch}`;
      if (this.vowelAfterConsonant && VOWEL_UPGRADES_MATRA[vKey]) {
        this.text = this.text.slice(0, this.lastStart) + VOWEL_UPGRADES_MATRA[vKey];
        this.mode = 'none';
        this.token = '';
        this.lastStart = this.text.length;
        return this.text;
      }
      if (!this.vowelAfterConsonant && VOWEL_UPGRADES_INDEP[vKey]) {
        this.text = this.text.slice(0, this.lastStart) + VOWEL_UPGRADES_INDEP[vKey];
        this.mode = 'none';
        this.token = '';
        this.lastStart = this.text.length;
        return this.text;
      }
      if (ch === '\\') {
        this.mode = 'none';
        this.token = '';
        this.lastStart = this.text.length;
        return this.text;
      }
      this.mode = 'none';
      this.token = '';
    }

    // mode === 'none'
    if (ch in ROMAN_SINGLE_CONSONANTS) {
      const cons = ROMAN_SINGLE_CONSONANTS[ch];
      this.lastStart = this.text.length;
      this.text += cons;
      this.mode = 'consonant';
      this.token = ch;
      return this.text;
    }

    if (ch in INDEPENDENT_VOWELS) {
      this.lastStart = this.text.length;
      this.text += INDEPENDENT_VOWELS[ch];
      this.mode = 'vowel';
      this.token = ch;
      this.vowelAfterConsonant = false;
      return this.text;
    }

    if (ch === '.') {
      if (this.text.endsWith('।')) {
        this.text = this.text.slice(0, -1) + '॥';
      } else {
        this.text += '।';
      }
      this.lastStart = this.text.length;
      return this.text;
    }

    if (ch in DIGITS_AND_SIGNS) {
      this.text += DIGITS_AND_SIGNS[ch];
      this.lastStart = this.text.length;
      return this.text;
    }

    this.text += ch;
    this.lastStart = this.text.length;
    return this.text;
  }

  // Re-evaluate from raw ASCII without last raw keystroke, OR delete last Devanagari char
  backspace() {
    if (!this.raw) return '';
    const nextRaw = this.raw.slice(0, -1);
    this.replay(nextRaw);
    return this.text;
  }

  replay(rawStr) {
    this.reset();
    for (const ch of rawStr) {
      this.pushChar(ch);
    }
    return this.text;
  }

  // Check if current uncommitted token could grow into a matching prefix of `targetUnicode`
  canExtendToMatch(targetUnicode) {
    if (!this.token) return false;
    const candidates = EXTENDABLE_PREFIXES.get(this.token);
    if (!candidates) return false;
    const prefixBeforeActive = this.text.slice(0, this.lastStart);
    if (!targetUnicode.startsWith(prefixBeforeActive)) return false;
    const restTarget = targetUnicode.slice(prefixBeforeActive.length);
    return candidates.some((cand) => restTarget.startsWith(cand));
  }
}

export function transliterateRomanized(rawAscii) {
  const c = new RomanizedComposer();
  return c.replay(rawAscii);
}

// Canonical Devanagari -> Romanized keystroke converter (for OSK guidance & verification)
const DEV_TO_ROMAN = {
  'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo',
  'ऋ': 'R', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au',
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ng',
  'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'yn',
  'ट': 'T', 'ठ': 'Th', 'ड': 'D', 'ढ': 'Dh', 'ण': 'N',
  'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
  'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v',
  'श': 'sh', 'ष': 'Sh', 'स': 's', 'ह': 'h',
  'ा': 'aa', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo',
  'ृ': 'R', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au',
  'ं': 'M', 'ँ': '*', 'ः': 'H',
  '।': '.', '॥': '..', 'ॐ': '~', '.': '=',
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9'
};

const MATRA_CHARS = new Set([
  AA_MATRA, SHORT_I_MATRA, LONG_II_MATRA, U_MATRA, UU_MATRA,
  RI_MATRA, E_MATRA, AI_MATRA, O_MATRA, AU_MATRA
]);

export function unicodeToRomanKeys(unicodeText) {
  if (!unicodeText) return '';
  const chars = Array.from(unicodeText);
  let out = '';
  let i = 0;

  while (i < chars.length) {
    const ch = chars[i];

    // Special 2-consonant conjunct shortcuts
    if (ch === 'क' && chars[i + 1] === HALANT && chars[i + 2] === 'ष') {
      out += 'ksh';
      i += 3;
      const after = chars[i];
      if (!after || (!MATRA_CHARS.has(after) && after !== HALANT)) {
        if (after && (isDevanagariConsonant(after) || after === ' ' || !DEV_TO_ROMAN[after])) {
          // Wait: if followed by space/end or consonant, inherent `a` if another consonant follows!
          if (isDevanagariConsonant(after)) out += 'a';
        }
      }
      continue;
    }

    if (ch === 'ज' && chars[i + 1] === HALANT && chars[i + 2] === 'ञ') {
      out += 'gyn';
      i += 3;
      const after = chars[i];
      if (after && isDevanagariConsonant(after)) out += 'a';
      continue;
    }

    if (isDevanagariConsonant(ch)) {
      out += DEV_TO_ROMAN[ch];
      const next = chars[i + 1];
      if (next === HALANT) {
        if (i + 2 < chars.length && isDevanagariConsonant(chars[i + 2])) {
          // Automatic halant between consonants unless ambiguous `k+s` / `g+y` / `t+h` etc.
          const nextCons = chars[i + 2];
          const pairCreatesAmbiguity =
            (ch === 'क' && nextCons === 'स') ||
            (ch === 'क' && nextCons === 'ह') ||
            (ch === 'ग' && nextCons === 'ह') ||
            (ch === 'ग' && nextCons === 'य') ||
            (ch === 'ज' && nextCons === 'ह') ||
            (ch === 'ज' && nextCons === 'न') ||
            (ch === 'च' && nextCons === 'ह') ||
            (ch === 'छ' && nextCons === 'ह') ||
            (ch === 'ट' && nextCons === 'ह') ||
            (ch === 'ड' && nextCons === 'ह') ||
            (ch === 'त' && nextCons === 'ह') ||
            (ch === 'द' && nextCons === 'ह') ||
            (ch === 'प' && nextCons === 'ह') ||
            (ch === 'ब' && nextCons === 'ह') ||
            (ch === 'स' && nextCons === 'ह') ||
            (ch === 'श' && nextCons === 'ह') ||
            (ch === 'ष' && nextCons === 'ह') ||
            (ch === 'न' && nextCons === 'ग') ||
            (ch === 'य' && nextCons === 'न');
          if (pairCreatesAmbiguity) {
            out += '/';
          }
          i += 2;
        } else {
          // Explicit word-final halant
          out += '/';
          i += 2;
        }
      } else if (next && MATRA_CHARS.has(next)) {
        // Matra follows immediately
        i += 1;
      } else if (next && isDevanagariConsonant(next)) {
        // Needs explicit `a` so next consonant doesn't auto-join with halant
        out += 'a';
        i += 1;
      } else if (next === 'अ' || next === 'आ' || next === 'इ' || next === 'ई' || next === 'उ' || next === 'ऊ' || next === 'ए' || next === 'ऐ' || next === 'ओ' || next === 'औ') {
        out += 'a\\';
        i += 1;
      } else {
        i += 1;
      }
      continue;
    }

    if (DEV_TO_ROMAN[ch] !== undefined) {
      out += DEV_TO_ROMAN[ch];
    } else {
      out += ch;
    }
    i += 1;
  }

  return out;
}

// Compute the recommended next physical US QWERTY key for Romanized mode given current typed raw & target word
export function getRomanizedNextKeyTarget(typedRaw, targetUnicode) {
  if (!targetUnicode) return null;
  const canonicalKeys = unicodeToRomanKeys(targetUnicode);
  // Check if typedRaw is a prefix of canonicalKeys first
  let nextAscii = null;
  if (canonicalKeys.startsWith(typedRaw)) {
    nextAscii = canonicalKeys[typedRaw.length] ?? null;
  } else {
    // Recompute from remaining target Unicode based on matched prefix of composer output
    const comp = new RomanizedComposer();
    const currentOut = comp.replay(typedRaw);
    if (comp.token && EXTENDABLE_PREFIXES.has(comp.token)) {
      const prefixBefore = currentOut.slice(0, comp.lastStart);
      if (targetUnicode.startsWith(prefixBefore)) {
        const rest = targetUnicode.slice(prefixBefore.length);
        const targetCanonical = unicodeToRomanKeys(rest);
        if (targetCanonical.startsWith(comp.token)) {
          nextAscii = targetCanonical[comp.token.length];
        }
      }
    }
    if (!nextAscii) {
      // Match longest valid Devanagari prefix
      let matchedLen = 0;
      const maxLen = Math.min(currentOut.length, targetUnicode.length);
      for (let idx = 0; idx < maxLen; idx += 1) {
        if (currentOut[idx] === targetUnicode[idx]) matchedLen += 1;
        else break;
      }
      const remaining = targetUnicode.slice(matchedLen);
      const remKeys = unicodeToRomanKeys(remaining);
      // Avoid emitting duplicate 'a' if composer already consumed consonant
      if (comp.mode === 'vowel' && comp.token === 'a' && remKeys.startsWith('a')) {
        nextAscii = remKeys[0];
      } else {
        nextAscii = remKeys[0] ?? null;
      }
    }
  }

  if (!nextAscii) return null;
  const base = getEnglishKeyTarget(nextAscii);
  if (!base) return null;
  const previewChar =
    ROMAN_SINGLE_CONSONANTS[nextAscii] ??
    INDEPENDENT_VOWELS[nextAscii] ??
    DIGITS_AND_SIGNS[nextAscii] ??
    nextAscii;
  return {
    ...base,
    label: previewChar,
    hintText: base.shift ? `Shift+${nextAscii}` : nextAscii
  };
}

export function getRomanizedKeyDisplay(keyDef) {
  if (keyDef.special) return { primary: keyDef.label, secondary: '', qwerty: '' };
  const mapSingle = (k) => {
    if (k in ROMAN_SINGLE_CONSONANTS) return ROMAN_SINGLE_CONSONANTS[k];
    if (k in INDEPENDENT_VOWELS) return INDEPENDENT_VOWELS[k];
    if (k in DIGITS_AND_SIGNS) return DIGITS_AND_SIGNS[k];
    if (k === '.') return '।';
    return k;
  };
  const primary = mapSingle(keyDef.normal);
  const secondary = mapSingle(keyDef.shift);
  return {
    primary,
    secondary: secondary === primary ? '' : secondary,
    qwerty: keyDef.normal.toUpperCase()
  };
}
