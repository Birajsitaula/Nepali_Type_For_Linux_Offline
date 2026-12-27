// Nepali Unicode (Traditional) keymap based on canonical MPP layout (/usr/share/m17n/ne-trad.mim).
// Mirrors Remington/Preeti finger placements while outputting logical Devanagari Unicode:
// consonant first + ि (l), halant (\) for conjuncts, [ for leading Reph (र्).

import { getEnglishKeyTarget } from './english.js';
import {
  NUKTA,
  splitDevanagariAksharas, isDevanagariConsonant
} from './preeti.js';

export const TRAD_KEY_MAP = {
  // Number row
  '`': 'ञ',
  '~': '॥',
  '1': '१',
  '!': 'ज्ञ',
  '2': '२',
  '@': 'ई',
  '3': '३',
  '#': 'घ',
  '4': '४',
  '$': 'द्ध',
  '5': '५',
  '%': 'छ',
  '6': '६',
  '^': 'ट',
  '7': '७',
  '&': 'ठ',
  '8': '८',
  '*': 'ड',
  '9': '९',
  '(': 'ढ',
  '0': '०',
  ')': 'ण',
  '-': 'औ',
  '_': 'ओ',
  '=': '.', // abbreviation/decimal dot (matching Preeti & ne-trad-ttf)
  '+': '\u200C', // ZWNJ

  // Top letter row
  'q': 'त्र',
  'Q': 'त्त',
  'w': 'ध',
  'W': 'ड्ढ',
  'e': 'भ',
  'E': 'ऐ',
  'r': 'च',
  'R': 'द्ब',
  't': 'त',
  'T': 'ट्ट',
  'y': 'थ',
  'Y': 'ठ्ठ',
  'u': 'ग',
  'U': 'ऊ',
  'i': 'ष',
  'I': 'क्ष',
  'o': 'य',
  'O': 'इ',
  'p': 'उ',
  'P': 'ए',
  '[': 'र्',
  '{': 'ृ',
  ']': 'े',
  '}': 'ै',
  '\\': '्',
  '|': 'ं',

  // Home row
  'a': 'ब',
  'A': 'आ',
  's': 'क',
  'S': 'ङ्क',
  'd': 'म',
  'D': 'ङ्ग',
  'f': 'ा',
  'F': 'ँ',
  'g': 'न',
  'G': 'द्द',
  'h': 'ज',
  'H': 'झ',
  'j': 'व',
  'J': 'ो',
  'k': 'प',
  'K': 'फ',
  'l': 'ि',
  'L': 'ी',
  ';': 'स',
  ':': 'ट्ठ',
  '\'': 'ु',
  '"': 'ू',

  // Bottom row
  'z': 'श',
  'Z': 'क्क',
  'x': 'ह',
  'X': 'ह्य',
  'c': 'अ',
  'C': 'ऋ',
  'v': 'ख',
  'V': 'ॐ',
  'b': 'द',
  'B': 'ौ',
  'n': 'ल',
  'N': 'द्य',
  'm': 'ः',
  'M': 'ड्ड',
  ',': ',',
  '<': 'ङ',
  '.': '।',
  '>': 'श्र',
  '/': 'र',
  '?': 'रु'
};

// Build reverse Unicode token -> ASCII QWERTY keystroke map
// Prefer multi-char direct ligatures when matching, otherwise single char.
const REVERSE_TRAD_MULTI = [
  ['ड्ढ', 'W'],
  ['द्ब', 'R'],
  ['ट्ट', 'T'],
  ['ठ्ठ', 'Y'],
  ['ट्ठ', ':'],
  ['ङ्क', 'S'],
  ['ङ्ग', 'D'],
  ['क्क', 'Z'],
  ['ह्य', 'X'],
  ['द्य', 'N'],
  ['ड्ड', 'M'],
  ['द्द', 'G'],
  ['द्ध', '$'],
  ['त्त', 'Q'],
  ['क्ष', 'I'],
  ['त्र', 'q'],
  ['ज्ञ', '!'],
  ['श्र', '>'],
  ['रु', '?'],
  ['र्', '[']
];

const REVERSE_TRAD_SINGLE = new Map();
for (const [asciiKey, uni] of Object.entries(TRAD_KEY_MAP)) {
  if ([...uni].length === 1 && !REVERSE_TRAD_SINGLE.has(uni)) {
    REVERSE_TRAD_SINGLE.set(uni, asciiKey);
  }
}
// Extra practical mappings (standard punctuation when user types custom text)
REVERSE_TRAD_SINGLE.set(' ', ' ');
REVERSE_TRAD_SINGLE.set('.', '=');

export function mapTraditionalKeyEvent(event, swapSlashHalant = false) {
  if (event.ctrlKey || event.metaKey || event.altKey) return null;
  if (event.key.length !== 1) return null;
  let k = event.key;
  if (swapSlashHalant) {
    if (k === '/') k = '\\';
    else if (k === '\\') k = '/';
  }
  return TRAD_KEY_MAP[k] ?? k;
}

// Convert any Devanagari Unicode text to its canonical Traditional Unicode keystroke string
export function unicodeToTradKeys(unicodeText, swapSlashHalant = false) {
  if (!unicodeText) return '';
  let out = '';
  let i = 0;
  while (i < unicodeText.length) {
    let hit = false;
    // Check leading Reph `र्` only when followed by a consonant (otherwise `/\`!)
    if (unicodeText.startsWith('र्', i) && i + 2 < unicodeText.length && isDevanagariConsonant(unicodeText[i + 2])) {
      out += '[';
      i += 2;
      hit = true;
    }
    if (!hit) {
      for (const [seq, key] of REVERSE_TRAD_MULTI) {
        if (seq === 'र्') continue;
        if (unicodeText.startsWith(seq, i)) {
          out += key;
          i += seq.length;
          hit = true;
          break;
        }
      }
    }
    if (!hit) {
      const ch = unicodeText[i];
      if (ch !== NUKTA) {
        let key = REVERSE_TRAD_SINGLE.get(ch) ?? ch;
        if (swapSlashHalant) {
          if (key === '\\') key = '/';
          else if (key === '/') key = '\\';
        }
        out += key;
      }
      i += 1;
    }
  }
  return out;
}

// Given remaining target Unicode text (from cursor onwards), determine the next QWERTY key to highlight
export function getTraditionalNextKeyTarget(remainingUnicode, swapSlashHalant = false) {
  if (!remainingUnicode) return null;
  const keys = unicodeToTradKeys(remainingUnicode, swapSlashHalant);
  if (!keys) return null;
  const nextAscii = keys[0];
  const base = getEnglishKeyTarget(nextAscii);
  if (!base) return null;
  const lookupKey = swapSlashHalant
    ? (nextAscii === '/' ? '\\' : nextAscii === '\\' ? '/' : nextAscii)
    : nextAscii;
  const outputChar = TRAD_KEY_MAP[lookupKey] ?? nextAscii;
  return {
    ...base,
    label: outputChar,
    hintText: base.shift ? `Shift+${nextAscii}` : nextAscii
  };
}

export function getTraditionalKeyDisplay(keyDef, swapSlashHalant = false) {
  if (keyDef.special) return { primary: keyDef.label, secondary: '', qwerty: '' };
  let n = keyDef.normal;
  let s = keyDef.shift;
  if (swapSlashHalant) {
    if (n === '/') n = '\\';
    else if (n === '\\') n = '/';
  }
  const primary = TRAD_KEY_MAP[n] ?? n;
  const secondary = TRAD_KEY_MAP[s] ?? s;
  return {
    primary: primary === '\u200D' ? 'ZWJ' : primary === '\u200C' ? 'ZWNJ' : primary,
    secondary: secondary === '\u200D' ? 'ZWJ' : secondary === '\u200C' ? 'ZWNJ' : (secondary === primary ? '' : secondary),
    qwerty: keyDef.normal.toUpperCase()
  };
}

export { splitDevanagariAksharas };
