// Preeti (Traditional Remington) keymap, Devanagari Unicode preview converter,
// Unicode -> Preeti encoder, and Devanagari Akshara (syllable cluster) splitter.
// Every ASCII key 0x21..0x7E and standard Preeti Alt-glyph is mapped deterministically.

import { getEnglishKeyTarget } from './english.js';

export const HALANT = '\u094D';
export const NUKTA = '\u093C';
export const ANUSVARA = '\u0902';
export const CHANDRABINDU = '\u0901';
export const VISARGA = '\u0903';
export const SHORT_I_MATRA = '\u093F';
export const LONG_II_MATRA = '\u0940';
export const AA_MATRA = '\u093E';
export const E_MATRA = '\u0947';
export const AI_MATRA = '\u0948';
export const U_MATRA = '\u0941';
export const UU_MATRA = '\u0942';
export const RI_MATRA = '\u0943';
export const O_MATRA = '\u094B';
export const AU_MATRA = '\u094C';

const CONSONANT_SET = new Set([
  'क', 'ख', 'ग', 'घ', 'ङ',
  'च', 'छ', 'ज', 'झ', 'ञ',
  'ट', 'ठ', 'ड', 'ढ', 'ण',
  'त', 'थ', 'द', 'ध', 'न',
  'प', 'फ', 'ब', 'भ', 'म',
  'य', 'र', 'ल', 'व',
  'श', 'ष', 'स', 'ह'
]);

const MATRA_SET = new Set([
  AA_MATRA, SHORT_I_MATRA, LONG_II_MATRA, U_MATRA, UU_MATRA,
  RI_MATRA, E_MATRA, AI_MATRA, O_MATRA, AU_MATRA,
  '\u0945', '\u0946', '\u094A', '\u094E', '\u094F'
]);

const POST_SIGN_SET = new Set([ANUSVARA, CHANDRABINDU, VISARGA, NUKTA]);

export function isDevanagariConsonant(ch) {
  return CONSONANT_SET.has(ch);
}

export function isDevanagariMatra(ch) {
  return MATRA_SET.has(ch);
}

export function isDevanagariPostSign(ch) {
  return POST_SIGN_SET.has(ch);
}

// Split a Devanagari Unicode word into Aksharas (visual consonant/vowel clusters)
// with codepoint slice ranges [start, end) so HarfBuzz shapes every cluster intact.
export function splitDevanagariAksharas(word) {
  const clusters = [];
  const chars = Array.from(word);
  let i = 0;

  while (i < chars.length) {
    const start = i;
    const ch = chars[i];

    if (CONSONANT_SET.has(ch)) {
      i += 1;
      if (chars[i] === NUKTA) i += 1;
      // Join conjunct consonants chained by halant (plus optional ZWJ/ZWNJ)
      while (
        chars[i] === HALANT &&
        i + 1 < chars.length &&
        (CONSONANT_SET.has(chars[i + 1]) || chars[i + 1] === '\u200D' || chars[i + 1] === '\u200C')
      ) {
        if (chars[i + 1] === '\u200D' || chars[i + 1] === '\u200C') {
          i += 2;
          if (i < chars.length && CONSONANT_SET.has(chars[i])) {
            i += 1;
            if (chars[i] === NUKTA) i += 1;
          }
          break;
        }
        i += 2; // consume halant + next consonant
        if (chars[i] === NUKTA) i += 1;
      }
      // Trailing halant (word-final / explicit half consonant)
      if (chars[i] === HALANT) {
        i += 1;
      } else {
        while (i < chars.length && MATRA_SET.has(chars[i])) {
          i += 1;
        }
      }
      while (i < chars.length && POST_SIGN_SET.has(chars[i])) {
        i += 1;
      }
    } else {
      i += 1;
      while (i < chars.length && (MATRA_SET.has(chars[i]) || POST_SIGN_SET.has(chars[i]))) {
        i += 1;
      }
    }

    clusters.push({
      text: chars.slice(start, i).join(''),
      start,
      end: i
    });
  }

  return clusters;
}

// Single ASCII/Alt-glyph display mapping for the On-Screen Keyboard & keymap table.
// Every printable US QWERTY key (unshifted + shifted) is explicitly defined.
export const PREETI_SINGLE_KEY_MAP = {
  // Number row
  '`': 'ञ',
  '~': 'ञ्',
  '1': 'ज्ञ',
  '!': '१',
  '2': 'द्द',
  '@': '२',
  '3': 'घ',
  '#': '३',
  '4': 'द्ध',
  '$': '४',
  '5': 'छ',
  '%': '५',
  '6': 'ट',
  '^': '६',
  '7': 'ठ',
  '&': '७',
  '8': 'ड',
  '*': '८',
  '9': 'ढ',
  '(': '९',
  '0': 'ण्',
  ')': '०',
  '-': '(',
  '_': ')',
  '=': '.',
  '+': 'ं',

  // Top letter row
  'q': 'त्र',
  'Q': 'त्त',
  'w': 'ध',
  'W': 'ध्',
  'e': 'भ',
  'E': 'भ्',
  'r': 'च',
  'R': 'च्',
  't': 'त',
  'T': 'त्',
  'y': 'थ',
  'Y': 'थ्',
  'u': 'ग',
  'U': 'ग्',
  'i': 'ष्',
  'I': 'क्ष्',
  'o': 'य',
  'O': 'इ',
  'p': 'उ',
  'P': 'ए',
  '[': 'ृ',
  '{': 'र्',
  ']': 'े',
  '}': 'ै',
  '\\': '्',
  '|': '्र',

  // Home row
  'a': 'ब',
  'A': 'ब्',
  's': 'क',
  'S': 'क्',
  'd': 'म',
  'D': 'म्',
  'f': 'ा',
  'F': 'ँ',
  'g': 'न',
  'G': 'न्',
  'h': 'ज',
  'H': 'ज्',
  'j': 'व',
  'J': 'व्',
  'k': 'प',
  'K': 'प्',
  'l': 'ि',
  'L': 'ी',
  ';': 'स',
  ':': 'स्',
  '\'': 'ु',
  '"': 'ू',

  // Bottom row
  'z': 'श',
  'Z': 'श्',
  'x': 'ह',
  'X': 'ह्',
  'c': 'अ',
  'C': 'ऋ',
  'v': 'ख',
  'V': 'ख्',
  'b': 'द',
  'B': 'द्य',
  'n': 'ल',
  'N': 'ल्',
  'm': 'ः~', // right-loop modifier (km=फ, pm=ऊ, qm=क्र, em=झ)
  'M': 'ः',
  ',': ',',
  '<': '?',
  '.': '।',
  '>': 'श्र',
  '/': 'र',
  '?': 'रु',

  // Standard Windows-1252 Preeti Alt-glyph characters
  'ª': 'ङ',      // Alt+0170 (or Alt+n in-app)
  '«': '्र',     // Alt+0171 (or Alt+r in-app) — round-consonant rakar (ट्र, ड्र)
  'ç': 'ॐ',      // Alt+0231 (or Alt+o in-app)
  '´': 'झ',      // Alt+0180 (or Alt+j in-app)
  '‰': 'झ्',     // Alt+0137
  '£': 'घ्',     // Alt+0163 (or Alt+g in-app)
  '§': 'ट्ट',    // Alt+0167 (or Alt+t in-app)
  '¡': 'क्',     // Alt+0161
  '¢': 'द्घ',    // Alt+0162
  '¥': 'द्ध',    // Alt+0165
  '˜': 'ऽ'       // Alt+0152
};

// In-app Linux-friendly Alt+letter shortcuts AND Windows Alt+0xxx codes -> Preeti char
export const PREETI_ALT_SHORTCUTS = {
  n: 'ª', // ङ
  N: 'ª',
  r: '«', // ्र (round)
  R: '«',
  o: 'ç', // ॐ
  O: 'ç',
  j: '´', // झ
  J: '‰', // झ्
  g: '£', // घ्
  G: '£',
  t: '§', // ट्ट
  T: '§',
  d: '¢', // द्घ
  D: '¢'
};

export const PREETI_ALT_NUMPAD_CODES = {
  '0170': 'ª',
  '0171': '«',
  '0231': 'ç',
  '0180': '´',
  '0137': '‰',
  '0163': '£',
  '0167': '§',
  '0161': '¡',
  '0162': '¢',
  '0165': '¥',
  '0152': '˜'
};

export const PREETI_ALT_CHAR_TO_KEY = {
  'ª': { key: 'n', numpad: '0170', desc: 'ङ (Nga)' },
  '«': { key: 'r', numpad: '0171', desc: '्र (Round Rakar, e.g. ट्र)' },
  'ç': { key: 'o', numpad: '0231', desc: 'ॐ (Om)' },
  '´': { key: 'j', numpad: '0180', desc: 'झ (Jha)' },
  '‰': { key: 'J', numpad: '0137', desc: 'झ् (Half Jha)' },
  '£': { key: 'g', numpad: '0163', desc: 'घ् (Half Gha)' },
  '§': { key: 't', numpad: '0167', desc: 'ट्ट (Tta conjunct)' }
};

// Ordered multi-char then single-char Preeti -> Unicode token table.
// Note: Half-letter + `f` (`ा`) merging and `l` (`ि`) / `{` (`र्`) reordering
// are handled structurally after tokenizing so every sequence behaves cleanly.
const PREETI_MULTI_TOKENS = [
  ['cf}', 'औ'],
  ['cf]', 'ओ'],
  ['cf', 'आ'],
  ['O{', 'ई'],
  ['pm', 'ऊ'],
  ['P]', 'ऐ'],
  ['em\\', 'झ्'],
  ['em', 'झ'],
  ['km\\', 'फ्'],
  ['km', 'फ'],
  ['qm\\', 'क्र्'],
  ['qm', 'क्र'],
  ['If', 'क्ष'],
  ['if', 'ष'],
  ['0f', 'ण'],
  ['`\\', 'ञ्'],
  ['?"', 'रू'],
  ['/"', 'रू'],
  ['/?', 'रु'],
  ['?\'', 'रु']
];

const PREETI_HALF_TO_FULL = {
  'क्': 'क',
  'ख्': 'ख',
  'ग्': 'ग',
  'घ्': 'घ',
  'ङ्': 'ङ',
  'च्': 'च',
  'छ्': 'छ',
  'ज्': 'ज',
  'झ्': 'झ',
  'ञ्': 'ञ',
  'ट्': 'ट',
  'ठ्': 'ठ',
  'ड्': 'ड',
  'ढ्': 'ढ',
  'ण्': 'ण',
  'त्': 'त',
  'थ्': 'थ',
  'द्': 'द',
  'ध्': 'ध',
  'न्': 'न',
  'प्': 'प',
  'फ्': 'फ',
  'ब्': 'ब',
  'भ्': 'भ',
  'म्': 'म',
  'य्': 'य',
  'र्': 'र',
  'ल्': 'ल',
  'व्': 'व',
  'श्': 'श',
  'ष्': 'ष',
  'स्': 'स',
  'ह्': 'ह',
  'क्ष्': 'क्ष',
  'त्र्': 'त्र',
  'ज्ञ्': 'ज्ञ'
};

// Direct single-character mapping used by converter
const PREETI_RAW_SINGLE = {
  ...PREETI_SINGLE_KEY_MAP,
  'm': 'ः', // standalone m fallback; km/pm/qm/em already handled by multi-tokens
  '~': 'ञ्',
  '`': 'ञ',
  '|': '\u094D\u0930', // ्र
  '«': '\u094D\u0930', // ्र (round consonants)
  '\\': HALANT,
  '{': 'REPH_TOKEN'
};

// Deterministic Preeti ASCII -> Devanagari Unicode converter
export function preetiToUnicode(input) {
  if (!input) return '';

  // Step 1: Tokenize multi-char Preeti ligatures and single chars
  const tokens = [];
  let i = 0;
  while (i < input.length) {
    let matched = false;
    for (const [pat, rep] of PREETI_MULTI_TOKENS) {
      if (input.startsWith(pat, i)) {
        tokens.push(rep);
        i += pat.length;
        matched = true;
        break;
      }
    }
    if (matched) continue;

    const ch = input[i];
    if (ch === 'f' && tokens.length > 0) {
      // Combine `half + f (ा)` into full consonant; e.g. `Df` -> `म`, `If` -> `क्ष`, `0f` -> `ण`
      const prev = tokens[tokens.length - 1];
      if (PREETI_HALF_TO_FULL[prev]) {
        tokens[tokens.length - 1] = PREETI_HALF_TO_FULL[prev];
        i += 1;
        continue;
      }
    }

    if (ch === '\\' && tokens.length > 0) {
      const prev = tokens[tokens.length - 1];
      if (CONSONANT_SET.has(prev)) {
        tokens[tokens.length - 1] = prev + HALANT;
        i += 1;
        continue;
      }
    }

    if (ch === ']' && tokens.length > 0 && tokens[tokens.length - 1] === 'ा') {
      // `ा` + `े` (`f]`!) -> `ो` (`U+094B`)
      tokens[tokens.length - 1] = O_MATRA;
      i += 1;
      continue;
    }

    if (ch === '}' && tokens.length > 0 && tokens[tokens.length - 1] === 'ा') {
      // `ा` + `ै` (`f}`!) -> `ौ` (`U+094C`)
      tokens[tokens.length - 1] = AU_MATRA;
      i += 1;
      continue;
    }

    if (ch === 'm' && tokens.length > 0) {
      const prev = tokens[tokens.length - 1];
      if (prev === 'प') {
        tokens[tokens.length - 1] = 'फ';
        i += 1;
        continue;
      }
      if (prev === 'उ') {
        tokens[tokens.length - 1] = 'ऊ';
        i += 1;
        continue;
      }
      if (prev === 'त्र') {
        tokens[tokens.length - 1] = 'क्र';
        i += 1;
        continue;
      }
      if (prev === 'भ') {
        tokens[tokens.length - 1] = 'झ';
        i += 1;
        continue;
      }
    }

    const mapped = PREETI_RAW_SINGLE[ch];
    tokens.push(mapped !== undefined ? mapped : ch);
    i += 1;
  }

  // Step 2: Reorder `l` (ि) placed BEFORE consonant cluster -> AFTER consonant cluster
  // Note: `ि` spans over half-consonant chains like `क्`+`त`, `न्`+`द`, `प्`+`र`, `श्`+`व`!
  const withShortI = [];
  let pendingShortI = false;
  for (let t = 0; t < tokens.length; t += 1) {
    const tok = tokens[t];
    if (tok === SHORT_I_MATRA) {
      if (pendingShortI) {
        withShortI.push(SHORT_I_MATRA);
      }
      pendingShortI = true;
      continue;
    }

    if (pendingShortI) {
      // Keep accumulating half-consonants (ending in halant `्` like `न्`, `क्`, `ष्`)
      withShortI.push(tok);
      const isHalfOnly = tok.endsWith(HALANT) && !tok.includes('क्र') && tok !== 'REPH_TOKEN';
      // Also check if next token is `्र` (`\u094D\u0930`, from `|` or `«`)
      const nextIsRakar = tokens[t + 1] === '\u094D\u0930';
      if (!isHalfOnly && !nextIsRakar) {
        withShortI.push(SHORT_I_MATRA);
        pendingShortI = false;
      }
      continue;
    }

    withShortI.push(tok);
  }
  if (pendingShortI) {
    withShortI.push(SHORT_I_MATRA);
  }

  // Step 3: Reorder `{` (REPH_TOKEN) placed AFTER the akshara -> BEFORE the akshara's base consonant
  // First join into flat string, then shift REPH_TOKEN cleanly before the preceding akshara.
  const flat = withShortI.join('');
  return applyRephReordering(flat);
}

function applyRephReordering(str) {
  let result = str;
  const marker = 'REPH_TOKEN';
  while (result.includes(marker)) {
    const idx = result.indexOf(marker);
    const prefix = result.slice(0, idx);
    const suffix = result.slice(idx + marker.length);
    if (!prefix) {
      result = 'र्' + suffix;
      continue;
    }
    const clusters = splitDevanagariAksharas(prefix);
    const last = clusters[clusters.length - 1];
    if (!last || !CONSONANT_SET.has(Array.from(last.text)[0])) {
      result = prefix + 'र्' + suffix;
    } else {
      const chars = Array.from(prefix);
      const beforeLast = chars.slice(0, last.start).join('');
      result = beforeLast + 'र्' + last.text + suffix;
    }
  }
  return result;
}

// ============================================================================
// Unicode -> Preeti Keystroke Sequence Encoder
// Converts any Devanagari Unicode text cleanly into canonical Preeti keystrokes,
// and also provides exact per-akshara Preeti keystroke segmentation.
// ============================================================================

const UNICODE_BASE_TO_PREETI = {
  // Independent vowels
  'अ': 'c',
  'आ': 'cf',
  'इ': 'O',
  'ई': 'O{',
  'उ': 'p',
  'ऊ': 'pm',
  'ऋ': 'C',
  'ए': 'P',
  'ऐ': 'P]',
  'ओ': 'cf]',
  'औ': 'cf}',

  // Full consonants
  'क': 's',
  'ख': 'v',
  'ग': 'u',
  'घ': '3',
  'ङ': 'ª',
  'च': 'r',
  'छ': '5',
  'ज': 'h',
  'झ': 'em',
  'ञ': '`',
  'ट': '6',
  'ठ': '7',
  'ड': '8',
  'ढ': '9',
  'ण': '0f',
  'त': 't',
  'थ': 'y',
  'द': 'b',
  'ध': 'w',
  'न': 'g',
  'प': 'k',
  'फ': 'km',
  'ब': 'a',
  'भ': 'e',
  'म': 'd',
  'य': 'o',
  'र': '/',
  'ल': 'n',
  'व': 'j',
  'श': 'z',
  'ष': 'if',
  'स': ';',
  'ह': 'x',

  // Digits & punctuation
  '०': ')',
  '१': '!',
  '२': '@',
  '३': '#',
  '४': '$',
  '५': '%',
  '६': '^',
  '७': '&',
  '८': '*',
  '९': '(',
  '।': '.',
  '॥': '..',
  'ॐ': 'ç',
  'ऽ': '˜',
  '.': '=',
  ',': ',',
  '?': '<',
  '(': '-',
  ')': '_',

  // Post signs & matras
  'ँ': 'F',
  'ं': '+',
  'ः': 'M',
  '्': '\\',
  'ा': 'f',
  'ि': 'l',
  'ी': 'L',
  'ु': '\'',
  'ू': '"',
  'ृ': '[',
  'े': ']',
  'ै': '}',
  'ो': 'f]',
  'ौ': 'f}'
};

const UNICODE_HALF_TO_PREETI = {
  'क': 'S',
  'ख': 'V',
  'ग': 'U',
  'घ': '3\\',
  'ङ': 'ª\\',
  'च': 'R',
  'छ': '5\\',
  'ज': 'H',
  'झ': 'em\\',
  'ञ': '`\\',
  'ट': '6\\',
  'ठ': '7\\',
  'ड': '8\\',
  'ढ': '9\\',
  'ण': '0',
  'त': 'T',
  'थ': 'Y',
  'द': 'b\\',
  'ध': 'W',
  'न': 'G',
  'प': 'K',
  'फ': 'km\\',
  'ब': 'A',
  'भ': 'E',
  'म': 'D',
  'य': 'o\\',
  'र': '/\\',
  'ल': 'N',
  'व': 'J',
  'श': 'Z',
  'ष': 'i',
  'स': ':',
  'ह': 'X'
};

const ROUND_RAKAR_BASES = new Set(['ट', 'ठ', 'ड', 'ढ']);

// Converts one single Unicode Akshara string into its Preeti keystroke string.
export function unicodeAksharaToPreeti(akshara) {
  const chars = Array.from(akshara).filter((c) => c !== '\u200D' && c !== '\u200C' && c !== NUKTA);
  if (!chars.length) return '';

  // Direct standalone vowel / punctuation / digit
  if (!CONSONANT_SET.has(chars[0])) {
    return chars.map((c) => UNICODE_BASE_TO_PREETI[c] ?? c).join('');
  }

  let idx = 0;
  let hasReph = false;

  // Check leading Reph `र्` (र + ् followed by another consonant)
  if (chars[0] === 'र' && chars[1] === HALANT && chars.length > 2 && CONSONANT_SET.has(chars[2])) {
    hasReph = true;
    idx = 2;
  }

  // Parse consonant chain C1 + ् + C2 + ् ... + Ck
  const consonants = [];
  while (idx < chars.length && CONSONANT_SET.has(chars[idx])) {
    consonants.push(chars[idx]);
    idx += 1;
    if (chars[idx] === HALANT) {
      if (idx + 1 < chars.length && CONSONANT_SET.has(chars[idx + 1])) {
        idx += 1;
      } else {
        // Explicit trailing halant
        idx += 1;
        consonants.push('__FINAL_HALANT__');
        break;
      }
    } else {
      break;
    }
  }

  const trailing = chars.slice(idx);
  let hasShortI = false;
  const otherMatrasAndSigns = [];
  for (const t of trailing) {
    if (t === SHORT_I_MATRA) {
      hasShortI = true;
    } else {
      otherMatrasAndSigns.push(t);
    }
  }

  // Build consonant body in Preeti
  let body = '';
  let ci = 0;
  const hasFinalHalant = consonants[consonants.length - 1] === '__FINAL_HALANT__';
  const cleanConsonants = hasFinalHalant ? consonants.slice(0, -1) : consonants;

  while (ci < cleanConsonants.length) {
    const c = cleanConsonants[ci];
    const next = cleanConsonants[ci + 1];
    const next2 = cleanConsonants[ci + 2];

    // Special 2-consonant Preeti ligatures (at end of chain or with halant if not last)
    const isLastPair = ci + 2 === cleanConsonants.length && !hasFinalHalant;
    const isPair = next !== undefined;

    if (isPair && c === 'क' && next === 'ष') {
      if (isLastPair) {
        body += 'If';
        ci += 2;
        continue;
      } else if (!hasFinalHalant || ci + 2 < cleanConsonants.length) {
        body += 'I';
        ci += 2;
        continue;
      }
    }
    if (isPair && c === 'त' && next === 'र') {
      body += isLastPair ? 'q' : 'q\\';
      ci += 2;
      continue;
    }
    if (isPair && c === 'ज' && next === 'ञ') {
      body += isLastPair ? '1' : '1\\';
      ci += 2;
      continue;
    }
    if (isPair && c === 'श' && next === 'र') {
      body += isLastPair ? '>' : '>\\';
      ci += 2;
      continue;
    }
    if (isPair && c === 'त' && next === 'त') {
      body += isLastPair ? 'Q' : 'Q\\';
      ci += 2;
      continue;
    }
    if (isPair && c === 'द' && next === 'य') {
      body += isLastPair ? 'B' : 'B\\';
      ci += 2;
      continue;
    }
    if (isPair && c === 'द' && next === 'द') {
      body += isLastPair ? '2' : '2\\';
      ci += 2;
      continue;
    }
    if (isPair && c === 'द' && next === 'ध') {
      body += isLastPair ? '4' : '4\\';
      ci += 2;
      continue;
    }
    if (isPair && c === 'क' && next === 'र') {
      body += isLastPair ? 'qm' : 'qm\\';
      ci += 2;
      continue;
    }

    // Standard `C + र` (rakar) when `र` is the final consonant in the chain
    if (isLastPair && next === 'र') {
      const baseFull = UNICODE_BASE_TO_PREETI[c] ?? c;
      const rakar = ROUND_RAKAR_BASES.has(c) ? '«' : '|';
      body += baseFull + rakar;
      ci += 2;
      continue;
    }

    // Check special `रु` / `रू`
    if (ci === cleanConsonants.length - 1 && !hasFinalHalant && c === 'र' && otherMatrasAndSigns[0] === U_MATRA) {
      body += '?';
      otherMatrasAndSigns.shift();
      ci += 1;
      continue;
    }

    // Check `C + ्` (half) vs final full consonant
    if (ci < cleanConsonants.length - 1 || hasFinalHalant) {
      // Wait: if `c === 'क'` and next === 'ष' handled above; check normal half
      // Note: if c+next+next2 is a known ligature? No, e.g. `न्` + `त्र` (`न्त्र`) handles `न्` here then `त्र` next!
      void next2;
      body += UNICODE_HALF_TO_PREETI[c] ?? ((UNICODE_BASE_TO_PREETI[c] ?? c) + '\\');
    } else {
      body += UNICODE_BASE_TO_PREETI[c] ?? c;
    }
    ci += 1;
  }

  let post = '';
  for (const s of otherMatrasAndSigns) {
    post += UNICODE_BASE_TO_PREETI[s] ?? s;
  }
  if (hasReph) {
    post += '{';
  }

  return (hasShortI ? 'l' : '') + body + post;
}

export function unicodeToPreeti(unicodeText) {
  if (!unicodeText) return '';
  return splitDevanagariAksharas(unicodeText)
    .map((ak) => unicodeAksharaToPreeti(ak.text))
    .join('');
}

// Segment a Unicode word into aligned display units for Preeti mode:
// Each unit holds the intact Devanagari Akshara + its exact Preeti key slice [start, end).
export function buildPreetiWordSegments(unicodeWord) {
  const aksharas = splitDevanagariAksharas(unicodeWord);
  const segments = [];
  let offset = 0;
  for (const ak of aksharas) {
    const preetiKeys = unicodeAksharaToPreeti(ak.text);
    segments.push({
      unicode: ak.text,
      keys: preetiKeys,
      start: offset,
      end: offset + preetiKeys.length
    });
    offset += preetiKeys.length;
  }
  return {
    unicode: unicodeWord,
    preeti: segments.map((s) => s.keys).join(''),
    segments
  };
}

// Translate a physical US QWERTY keyboard event into a Preeti character
export function mapPreetiKeyEvent(event, altNumpadBuffer = '') {
  if (event.altKey && !event.ctrlKey && !event.metaKey) {
    if (/^[0-9]$/.test(event.key)) {
      const nextBuf = (altNumpadBuffer + event.key).slice(-4);
      if (PREETI_ALT_NUMPAD_CODES[nextBuf]) {
        return { char: PREETI_ALT_NUMPAD_CODES[nextBuf], altNumpadBuffer: '' };
      }
      return { char: null, altNumpadBuffer: nextBuf };
    }
    if (PREETI_ALT_SHORTCUTS[event.key]) {
      return { char: PREETI_ALT_SHORTCUTS[event.key], altNumpadBuffer: '' };
    }
    return { char: null, altNumpadBuffer: '' };
  }

  if (event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
    return { char: event.key, altNumpadBuffer: '' };
  }
  return { char: null, altNumpadBuffer: '' };
}

// Describe which physical key on the On-Screen Keyboard must be pressed next for a target Preeti char
export function getPreetiKeyTarget(preetiChar) {
  if (!preetiChar) return null;
  if (PREETI_ALT_CHAR_TO_KEY[preetiChar]) {
    const info = PREETI_ALT_CHAR_TO_KEY[preetiChar];
    const base = getEnglishKeyTarget(info.key);
    return {
      code: base.code,
      shift: base.shift,
      shiftSide: base.shiftSide,
      alt: true,
      label: `${PREETI_SINGLE_KEY_MAP[preetiChar] || info.desc}`,
      hintText: `Alt+${info.key} (or Alt+${info.numpad})`,
      finger: base.finger
    };
  }
  const base = getEnglishKeyTarget(preetiChar);
  if (!base) return null;
  return {
    ...base,
    label: PREETI_SINGLE_KEY_MAP[preetiChar] ?? preetiChar,
    hintText: base.shift ? `Shift+${preetiChar}` : preetiChar
  };
}

export function getPreetiKeyDisplay(keyDef) {
  if (keyDef.special) return { primary: keyDef.label, secondary: '', qwerty: '' };
  const primary = PREETI_SINGLE_KEY_MAP[keyDef.normal] ?? keyDef.normal;
  const secondary = PREETI_SINGLE_KEY_MAP[keyDef.shift] ?? keyDef.shift;
  return {
    primary,
    secondary: secondary === primary ? '' : secondary,
    qwerty: keyDef.normal.toUpperCase()
  };
}
