import test from 'node:test';
import assert from 'node:assert/strict';

import {
  PREETI_SINGLE_KEY_MAP,
  PREETI_ALT_SHORTCUTS,
  PREETI_ALT_NUMPAD_CODES,
  preetiToUnicode,
  unicodeToPreeti,
  splitDevanagariAksharas,
  buildPreetiWordSegments,
  mapPreetiKeyEvent,
  getPreetiKeyTarget
} from '../src/keymaps/preeti.js';

import {
  TRAD_KEY_MAP,
  mapTraditionalKeyEvent,
  unicodeToTradKeys,
  getTraditionalNextKeyTarget
} from '../src/keymaps/unicodeTrad.js';

import {
  RomanizedComposer,
  transliterateRomanized,
  unicodeToRomanKeys,
  getRomanizedNextKeyTarget
} from '../src/keymaps/unicodeRoman.js';

import { QWERTY_ROWS, getEnglishKeyTarget } from '../src/keymaps/english.js';
import { NEPALI_COMMON_WORDS, NEPALI_LOKSEWA_TERMS, NEPALI_PASSAGES } from '../src/data/nepaliWords.js';
import { GUIDED_LESSONS, BRIDGE_DRILLS } from '../src/data/lessons.js';

test('Preeti covers every printable US QWERTY key a-z, A-Z, 0-9, and symbols', () => {
  for (const row of QWERTY_ROWS) {
    for (const key of row) {
      if (key.special) continue;
      assert.ok(
        Object.prototype.hasOwnProperty.call(PREETI_SINGLE_KEY_MAP, key.normal),
        `Missing Preeti mapping for normal key: ${key.normal}`
      );
      assert.ok(
        Object.prototype.hasOwnProperty.call(PREETI_SINGLE_KEY_MAP, key.shift),
        `Missing Preeti mapping for shift key: ${key.shift}`
      );
    }
  }
});

test('Preeti ASCII -> Unicode conversion matches real Lok Sewa Nepali words', () => {
  const samples = [
    ['g]kfn', 'नेपाल'],
    ['nf]s', 'लोक'],
    [';]jf', 'सेवा'],
    ['cfof]u', 'आयोग'],
    [';+ljwfg', 'संविधान'],
    ['k|zf;g', 'प्रशासन'],
    ['sDKo\'6/', 'कम्प्युटर'],
    ['ljsf;', 'विकास'],
    ['ljsfz', 'विकाश'],
    ['lzIff', 'शिक्षा'],
    ['efiff', 'भाषा'],
    ['pbfx/0f', 'उदाहरण'],
    ['wd{', 'धर्म'],
    ['ljBfyL{', 'विद्यार्थी'],
    ['k"j{', 'पूर्व'],
    ['gd:t]', 'नमस्ते'],
    ['Joj:yf', 'व्यवस्था'],
    ['Oltxf;', 'इतिहास'],
    ['P]ltxfl;s', 'ऐतिहासिक'],
    ['Clif', 'ऋषि'],
    ['b\'Mv', 'दुःख'],
    ['k|foM', 'प्रायः'],
    ['sNof0f', 'कल्याण'],
    ['ljZj', 'विश्व'],
    ['tYo', 'तथ्य'],
    ['pQ/', 'उत्तर'],
    ['d\'Vo', 'मुख्य'],
    ['of]Uo', 'योग्य'],
    ['dWo', 'मध्य'],
    ['zAb', 'शब्द'],
    ['cEof;', 'अभ्यास'],
    ['>L', 'श्री'],
    ['qmddf', 'क्रममा'],
    ['km"n', 'फूल'],
    ['pmhf{', 'ऊर्जा'],
    ['O{Zj/', 'ईश्वर'],
    ['cfFvf', 'आँखा'],
    ['sf7df8f}+', 'काठमाडौं'],
    ['sf7df8f}F', 'काठमाडौँ'],
    ['dlGb/', 'मन्दिर'],
    ['zlSt', 'शक्ति'],
    ['lk|o', 'प्रिय'],
    ['l:ylt', 'स्थिति'],
    ['!@#$%^&*()', '१२३४५६७८९०'],
    ['1fg', 'ज्ञान'],
    ['kfq', 'पात्र'],
    ['a\'4', 'बुद्ध'],
    ['p2]Zo', 'उद्देश्य'],
    ['ç', 'ॐ'],
    [';ª\\3', 'सङ्घ'],
    ['/fi6«', 'राष्ट्र']
  ];

  for (const [preeti, expectedUnicode] of samples) {
    assert.equal(preetiToUnicode(preeti), expectedUnicode, `Failed for Preeti "${preeti}"`);
  }
});

test('Unicode -> Preeti -> Unicode round-trip holds for complex Devanagari words', () => {
  const words = [
    'नेपाल', 'सरकार', 'लोक', 'सेवा', 'आयोग', 'संविधान', 'प्रशासन', 'कम्प्युटर',
    'विकास', 'शिक्षा', 'भाषा', 'उदाहरण', 'धर्म', 'विद्यार्थी', 'पूर्व', 'नमस्ते',
    'व्यवस्था', 'इतिहास', 'ऐतिहासिक', 'ऋषि', 'दुःख', 'प्रायः', 'कल्याण', 'विश्व',
    'तथ्य', 'उत्तर', 'मुख्य', 'योग्य', 'मध्य', 'शब्द', 'अभ्यास', 'श्री', 'क्रम',
    'फूल', 'ऊर्जा', 'ईश्वर', 'आँखा', 'काठमाडौँ', 'मन्दिर', 'शक्ति', 'प्रिय', 'स्थिति',
    'ज्ञान', 'विज्ञान', 'पात्र', 'बुद्ध', 'उद्देश्य', 'राष्ट्र', 'राष्ट्रिय', 'सङ्घ',
    'अङ्क', 'गङ्गा', 'कृषि', 'प्रविधि', 'सञ्चार', 'विद्युतीय', 'सुरक्षा', 'सफलता',
    'कर्मचारी', 'मन्त्रालय', 'अधिकृत', 'कार्यालय', 'प्रतिवेदन', 'अनुसन्धान', '२०८३',
    'रु.', '१५,०००', 'अध्यक्ष', 'विज्ञप्ति', 'क्षमता', 'मूल्याङ्कन', 'औपचारिक', 'ओजस्वी',
    'चन्द्र', 'द्वारा', 'सिद्धान्त', 'उच्च', 'पत्ता', 'सत्ता', 'कहाँ', 'छैन', 'झण्डा', 'ॐ'
  ];

  for (const word of words) {
    const preeti = unicodeToPreeti(word);
    const back = preetiToUnicode(preeti);
    assert.equal(back, word, `Round-trip failed for "${word}" -> preeti "${preeti}" -> "${back}"`);
  }
});

test('Preeti Alt shortcuts and Windows Alt+0xxx numpad sequence work on Linux', () => {
  assert.equal(mapPreetiKeyEvent({ key: 'o', altKey: true, ctrlKey: false, metaKey: false }).char, 'ç');
  assert.equal(mapPreetiKeyEvent({ key: 'n', altKey: true, ctrlKey: false, metaKey: false }).char, 'ª');
  assert.equal(mapPreetiKeyEvent({ key: 'r', altKey: true, ctrlKey: false, metaKey: false }).char, '«');

  let buf = '';
  for (const d of ['0', '1', '7', '0']) {
    const res = mapPreetiKeyEvent({ key: d, altKey: true, ctrlKey: false, metaKey: false }, buf);
    buf = res.altNumpadBuffer;
    if (d === '0' && buf === '') {
      assert.equal(res.char, 'ª');
    }
  }
  assert.equal(getPreetiKeyTarget('«').alt, true);
});

test('Preeti word segmentation aligns Aksharas to keystroke slices', () => {
  const seg = buildPreetiWordSegments('विकास');
  assert.equal(seg.preeti, 'ljsf;');
  assert.deepEqual(
    seg.segments.map((s) => [s.unicode, s.keys]),
    [
      ['वि', 'lj'],
      ['का', 'sf'],
      ['स', ';']
    ]
  );
  assert.equal(splitDevanagariAksharas('कम्प्युटर').map((a) => a.text).join('|'), 'क|म्प्यु|ट|र');
});

test('Nepali Unicode Traditional (MPP) covers all QWERTY keys and round-trips words', () => {
  for (const row of QWERTY_ROWS) {
    for (const key of row) {
      if (key.special) continue;
      assert.ok(
        Object.prototype.hasOwnProperty.call(TRAD_KEY_MAP, key.normal),
        `Missing Trad mapping for normal key: ${key.normal}`
      );
      assert.ok(
        Object.prototype.hasOwnProperty.call(TRAD_KEY_MAP, key.shift),
        `Missing Trad mapping for shift key: ${key.shift}`
      );
    }
  }

  // Test consonant + ि order and halant joining in Traditional
  const words = ['नेपाल', 'विकास', 'संविधान', 'प्रशासन', 'कम्प्युटर', 'धर्म', 'विद्यार्थी', 'राष्ट्र', 'अङ्क', '२०८३'];
  for (const word of words) {
    const keys = unicodeToTradKeys(word);
    let typed = '';
    for (const k of keys) {
      typed += mapTraditionalKeyEvent({ key: k, ctrlKey: false, metaKey: false, altKey: false });
    }
    assert.equal(typed, word, `Trad key sequence "${keys}" did not reproduce "${word}" (got "${typed}")`);
  }

  // Verify `विकास` starts with `j` (व) then `l` (ि) in Traditional, opposite of Preeti `lj`
  assert.ok(unicodeToTradKeys('विकास').startsWith('jl'));
  assert.ok(unicodeToPreeti('विकास').startsWith('lj'));
  assert.equal(getTraditionalNextKeyTarget('विकास').code, 'KeyJ');
});

test('Nepali Unicode Romanized phonetic transliteration handles digraphs, vowels, and conjuncts', () => {
  const exactCases = [
    ['k', 'क'],
    ['kh', 'ख'],
    ['ksh', 'क्ष'],
    ['nepaal', 'नेपाल'],
    ['nepAl', 'नेपाल'],
    ['loksewaa', 'लोक्सेवा'],
    ['lokasewaa', 'लोकसेवा'],
    ['aayog', 'आयोग'],
    ['prashaasan', 'प्रशासन'],
    ['kshamaa', 'क्षमा'],
    ['gynaan', 'ज्ञान'],
    ['Gyaan', 'ज्ञान'],
    ['dharma', 'धर्म'],
    ['uttar', 'उत्तर'],
    ['shree', 'श्री'],
    ['shrI', 'श्री'],
    ['saMvidhAn', 'संविधान'],
    ['kRiSi', 'कृषि'],
    ['kRiShi', 'कृषि'],
    ['RiShi', 'ऋषि'],
    ['RiSi', 'ऋषि'],
    ['chha', 'छ'],
    ['chhaina', 'छैन'],
    ['kamal', 'कमल'],
    ['saMgha', 'संघ'],
    ['2083.', '२०८३।']
  ];

  for (const [ascii, expected] of exactCases) {
    assert.equal(transliterateRomanized(ascii), expected, `Romanized "${ascii}" failed`);
  }

  // Test mid-digraph extension helper (typing `k` toward `ख` should NOT flag an error)
  const comp = new RomanizedComposer();
  comp.pushChar('k');
  assert.equal(comp.canExtendToMatch('खबर'), true);
  comp.pushChar('h');
  assert.equal(comp.text, 'ख');

  // Test canonical round-trip `transliterateRomanized(unicodeToRomanKeys(word)) === word`
  const roundTripWords = [
    'नेपाल', 'सरकार', 'लोक', 'सेवा', 'आयोग', 'संविधान', 'प्रशासन', 'कम्प्युटर',
    'विकास', 'शिक्षा', 'धर्म', 'विद्यार्थी', 'पूर्व', 'नमस्ते', 'व्यवस्था', 'इतिहास',
    'ऋषि', 'दुःख', 'कल्याण', 'विश्व', 'तथ्य', 'उत्तर', 'मुख्य', 'योग्य', 'मध्य',
    'शब्द', 'अभ्यास', 'श्री', 'ज्ञान', 'विज्ञान', 'राष्ट्र', 'सङ्घ', 'कृषि', '२०८३', 'अङ्क'
  ];
  for (const word of roundTripWords) {
    const rom = unicodeToRomanKeys(word);
    const out = transliterateRomanized(rom);
    assert.equal(out, word, `Romanized round-trip failed for "${word}" -> "${rom}" -> "${out}"`);
  }

  // Test next key predictor
  assert.equal(getRomanizedNextKeyTarget('', 'नेपाल').code, 'KeyN');
  assert.equal(getRomanizedNextKeyTarget('k', 'खबर').code, 'KeyH');
  assert.ok(getEnglishKeyTarget('A').shift);
});

test('100% of Nepali corpus, lessons, passages, and bridge drills round-trip cleanly', () => {
  const allWords = new Set([
    ...NEPALI_COMMON_WORDS,
    ...NEPALI_LOKSEWA_TERMS
  ]);
  for (const p of NEPALI_PASSAGES) {
    for (const w of p.text.split(/\s+/)) allWords.add(w);
  }
  for (const l of GUIDED_LESSONS) {
    for (const w of l.nepaliWords) allWords.add(w);
  }
  for (const b of BRIDGE_DRILLS) {
    for (const item of b.items) {
      for (const w of item.word.split(/\s+/)) allWords.add(w);
    }
  }

  for (const word of allWords) {
    const preeti = unicodeToPreeti(word);
    const backPreeti = preetiToUnicode(preeti);
    assert.equal(backPreeti, word, `Corpus Preeti round-trip failed for "${word}" -> "${preeti}" -> "${backPreeti}"`);

    const tradKeys = unicodeToTradKeys(word);
    let backTrad = '';
    for (const k of tradKeys) {
      backTrad += mapTraditionalKeyEvent({ key: k, ctrlKey: false, metaKey: false, altKey: false });
    }
    assert.equal(backTrad, word, `Corpus Trad round-trip failed for "${word}" -> "${tradKeys}" -> "${backTrad}"`);

    const romKeys = unicodeToRomanKeys(word);
    const backRom = transliterateRomanized(romKeys);
    assert.equal(backRom, word, `Corpus Romanized round-trip failed for "${word}" -> "${romKeys}" -> "${backRom}"`);
  }
});
