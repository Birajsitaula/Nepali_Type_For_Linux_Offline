// Core typing test session engine: word generation, Preeti/Unicode/Romanized/English
// state handling, live metrics, timeline recording, missed-word collection, and Lok Sewa grading.

import { getEnglishWordPool, ENGLISH_PASSAGES, ENGLISH_LOKSEWA_IT } from '../data/englishWords.js';
import { NEPALI_COMMON_WORDS, NEPALI_LOKSEWA_TERMS, NEPALI_PASSAGES } from '../data/nepaliWords.js';
import { GUIDED_LESSONS, BRIDGE_DRILLS } from '../data/lessons.js';
import {
  preetiToUnicode,
  unicodeToPreeti,
  buildPreetiWordSegments,
  splitDevanagariAksharas,
  getPreetiKeyTarget
} from '../keymaps/preeti.js';
import {
  mapTraditionalKeyEvent,
  unicodeToTradKeys,
  getTraditionalNextKeyTarget
} from '../keymaps/unicodeTrad.js';
import {
  RomanizedComposer,
  unicodeToRomanKeys,
  getRomanizedNextKeyTarget
} from '../keymaps/unicodeRoman.js';
import { getEnglishKeyTarget } from '../keymaps/english.js';

export const TIME_OPTIONS = [
  { value: 15, label: '15s' },
  { value: 30, label: '30s' },
  { value: 60, label: '60s' },
  { value: 300, label: '5 min' }
];

export const WORD_COUNT_OPTIONS = [10, 25, 50, 100];

function pickRandomWords(pool, count, prevWord = '') {
  const out = [];
  let last = prevWord;
  for (let i = 0; i < count; i += 1) {
    let candidate = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1 && candidate === last) {
      candidate = pool[(pool.indexOf(candidate) + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length];
    }
    out.push(candidate);
    last = candidate;
  }
  return out;
}

function buildLessonWords(lessonId, language, targetCount = 45) {
  const lesson = GUIDED_LESSONS.find((l) => l.id === lessonId) || GUIDED_LESSONS[0];
  if (lesson.isPassage) {
    const passages = language === 'english' ? ENGLISH_PASSAGES : NEPALI_PASSAGES;
    const p = passages[Math.floor(Math.random() * passages.length)];
    return {
      words: p.text.split(/\s+/).filter(Boolean),
      meta: { title: `${lesson.title}: ${p.title}`, lesson }
    };
  }
  const pool = language === 'english' ? lesson.englishWords : lesson.nepaliWords;
  return {
    words: pickRandomWords(pool, targetCount),
    meta: { title: lesson.title, lesson }
  };
}

function buildBridgeWords(bridgeId) {
  const drill = BRIDGE_DRILLS.find((b) => b.id === bridgeId) || BRIDGE_DRILLS[0];
  const expanded = [];
  for (const item of drill.items) {
    for (const w of item.word.split(/\s+/)) {
      if (w) expanded.push({ word: w, note: item.note, phrase: item.word });
    }
  }
  return {
    words: expanded.map((x) => x.word),
    notes: expanded,
    drill
  };
}

export function generateWordList(config) {
  const {
    language = 'preeti',
    mode = 'time',
    wordCount = 25,
    lessonId = 'home-row',
    bridgeId = 'bridge-short-i',
    englishVariant = '200',
    nepaliVariant = 'common',
    customText = '',
    practiceWords = null
  } = config;

  if (Array.isArray(practiceWords) && practiceWords.length > 0) {
    const count = Math.max(practiceWords.length, Math.min(40, practiceWords.length * 3));
    return {
      words: pickRandomWords(practiceWords, count),
      meta: { title: 'Missed Words Drill', isPracticeMissed: true }
    };
  }

  if (mode === 'mock') {
    const passages = language === 'english' ? ENGLISH_PASSAGES : NEPALI_PASSAGES;
    const first = Math.floor(Math.random() * passages.length);
    const ordered = [...passages.slice(first), ...passages.slice(0, first)];
    return {
      words: ordered.flatMap(p => p.text.trim().split(/\s+/)),
      meta: { title: 'Lok Sewa mock test' }
    };
  }

  if (mode === 'custom') {
    const cleaned = (customText || '').trim();
    const tokens = cleaned
      ? cleaned.split(/\s+/).filter(Boolean)
      : (language === 'english'
        ? ENGLISH_PASSAGES[0].text.split(/\s+/)
        : NEPALI_PASSAGES[0].text.split(/\s+/));
    return {
      words: tokens,
      meta: { title: 'Custom Passage' }
    };
  }

  if (mode === 'lessons') {
    return buildLessonWords(lessonId, language, 45);
  }

  if (mode === 'bridge') {
    const b = buildBridgeWords(bridgeId);
    return {
      words: b.words,
      meta: { title: b.drill.title, drill: b.drill, notes: b.notes }
    };
  }

  // Time or Words mode
  const count = mode === 'words' ? wordCount : 120;
  if (language === 'english') {
    if (englishVariant === 'passage') {
      const p = ENGLISH_PASSAGES[Math.floor(Math.random() * ENGLISH_PASSAGES.length)];
      const words = p.text.split(/\s+/).filter(Boolean);
      return { words: mode === 'words' ? words.slice(0, count) : words, meta: { title: p.title } };
    }
    const pool = getEnglishWordPool(englishVariant);
    return { words: pickRandomWords(pool, count), meta: { title: `English ${englishVariant}` } };
  }

  if (nepaliVariant === 'passages') {
    const p = NEPALI_PASSAGES[Math.floor(Math.random() * NEPALI_PASSAGES.length)];
    const words = p.text.split(/\s+/).filter(Boolean);
    return { words: mode === 'words' ? words.slice(0, count) : words, meta: { title: p.title } };
  }

  const nePool = nepaliVariant === 'loksewa' ? NEPALI_LOKSEWA_TERMS : NEPALI_COMMON_WORDS;
  return { words: pickRandomWords(nePool, count), meta: { title: `Nepali ${nepaliVariant}` } };
}

export function createWordEntry(unicodeOrEnglishWord, language) {
  if (language === 'preeti') {
    const seg = buildPreetiWordSegments(unicodeOrEnglishWord);
    return {
      target: seg.preeti,
      displayUnicode: seg.unicode,
      segments: seg.segments,
      typed: '',
      typedUnicode: '',
      completed: false,
      hadError: false,
      isCorrect: false
    };
  }
  return {
    target: unicodeOrEnglishWord,
    displayUnicode: unicodeOrEnglishWord,
    segments: language === 'english'
      ? Array.from(unicodeOrEnglishWord).map((ch, idx) => ({ unicode: ch, start: idx, end: idx + 1 }))
      : splitDevanagariAksharas(unicodeOrEnglishWord).map((ak) => ({
          unicode: ak.text,
          start: ak.start,
          end: ak.end
        })),
    typed: '',
    typedRaw: '',
    completed: false,
    hadError: false,
    isCorrect: false
  };
}

export function evaluateLokSewaBenchmark(language, netWpm, accuracy) {
  const isEnglish = language === 'english';
  const minWpm = isEnglish ? 30 : 20;
  const strongWpm = isEnglish ? 40 : 25;
  const eliteWpm = isEnglish ? 50 : 32;

  if (netWpm >= eliteWpm && accuracy >= 92) {
    return {
      tier: 'distinction',
      label: 'Excellent performance',
      targetSummary: isEnglish ? 'Target: 30–40+ WPM @ 85–90%+' : 'Target: 20–25+ WPM @ 85–90%+',
      passed: true
    };
  }
  if (netWpm >= strongWpm && accuracy >= 88) {
    return {
      tier: 'strong',
      label: 'Strong performance',
      targetSummary: isEnglish ? 'Target: 30–40+ WPM @ 85–90%+' : 'Target: 20–25+ WPM @ 85–90%+',
      passed: true
    };
  }
  if (netWpm >= minWpm && accuracy >= 85) {
    return {
      tier: 'pass',
      label: 'Practice goal reached',
      targetSummary: isEnglish ? 'Target: 30–40+ WPM @ 85–90%+' : 'Target: 20–25+ WPM @ 85–90%+',
      passed: true
    };
  }
  if (netWpm >= minWpm * 0.75 && accuracy >= 80) {
    return {
      tier: 'approaching',
      label: 'Approaching Standard',
      targetSummary: isEnglish ? 'Target: 30–40+ WPM @ 85–90%+' : 'Target: 20–25+ WPM @ 85–90%+',
      passed: false
    };
  }
  return {
    tier: 'practice',
    label: 'Keep Building Rhythm',
    targetSummary: isEnglish ? 'Target: 30–40+ WPM @ 85–90%+' : 'Target: 20–25+ WPM @ 85–90%+',
    passed: false
  };
}

export class TypingSession {
  constructor(config = {}) {
    this.config = {
      language: 'preeti',
      mode: 'time',
      timeLimit: 60,
      wordCount: 25,
      lessonId: 'home-row',
      bridgeId: 'bridge-short-i',
      bridgeLayout: 'preeti',
      englishVariant: '200',
      nepaliVariant: 'common',
      customText: '',
      swapTradHalant: false,
      practiceWords: null,
      ...config
    };

    if (this.config.mode === 'mock') this.config.timeLimit = 300;
    this.isTimed = ['time', 'mock'].includes(this.config.mode);

    // In bridge mode, the active keymap is `bridgeLayout` ('preeti' | 'unicodeTrad')
    this.activeLanguage =
      this.config.mode === 'bridge'
        ? (this.config.bridgeLayout || 'preeti')
        : this.config.language;

    const generated = config.exactWords
      ? { words: [...config.exactWords], meta: config.exactMeta || { title: 'Repeated Passage' } }
      : generateWordList({ ...this.config, language: this.activeLanguage });

    this.meta = generated.meta;
    this.sourceWords = [...generated.words];
    this.words = generated.words.map((w) => createWordEntry(w, this.activeLanguage));

    // Cycle the same passage order if a fast typist exhausts the set.
    this.passageCycle = this.config.mode === 'mock' || (this.isTimed &&
      (this.activeLanguage === 'english' ? this.config.englishVariant === 'passage' : this.config.nepaliVariant === 'passages'))
      ? [...this.sourceWords] : null;
    this.currentWordIndex = 0;
    this.romanComposer = new RomanizedComposer();

    this.status = 'idle'; // 'idle' | 'running' | 'finished'
    this.startTimeMs = null;
    this.endTimeMs = null;
    this.lastKeyTimeMs = null;
    this.lastExpectedChar = null;

    this.keystrokesTotal = 0;
    this.keystrokesCorrect = 0;
    this.keystrokesIncorrect = 0;
    this.timeline = []; // { second, wpm, rawWpm, errors }
    this.secondErrors = 0;
    this.keyEvents = []; // { key, expected, isHit, latencyMs, bigram }
  }

  getCurrentWord() {
    return this.words[this.currentWordIndex] || null;
  }

  getElapsedMs(nowMs = Date.now()) {
    if (!this.startTimeMs) return 0;
    const end = this.endTimeMs ?? nowMs;
    return Math.max(1, end - this.startTimeMs);
  }

  getRemainingSeconds(nowMs = Date.now()) {
    if (!this.isTimed) return null;
    if (!this.startTimeMs) return this.config.timeLimit;
    const elapsedSec = Math.floor((nowMs - this.startTimeMs) / 1000);
    return Math.max(0, this.config.timeLimit - elapsedSec);
  }

  finishIfExpired(nowMs = Date.now()) {
    if (this.status !== 'running' || this.getRemainingSeconds(nowMs) !== 0) return false;
    this.finish(this.startTimeMs + this.config.timeLimit * 1000);
    return true;
  }

  ensureTimeBuffer() {
    if (!this.isTimed) return;
    if (this.currentWordIndex > this.words.length - 45) {
      const prev = this.words[this.words.length - 1]?.displayUnicode || '';
      const pool = this.activeLanguage === 'english'
        ? getEnglishWordPool(this.config.englishVariant === 'passage' ? '200' : this.config.englishVariant)
        : (this.config.nepaliVariant === 'loksewa' ? NEPALI_LOKSEWA_TERMS : NEPALI_COMMON_WORDS);
      const more = this.passageCycle || pickRandomWords(pool, 60, prev);
      for (const w of more) {
        this.sourceWords.push(w);
        this.words.push(createWordEntry(w, this.activeLanguage));
      }
    }
  }

  startIfIdle(nowMs = Date.now()) {
    if (this.status === 'idle') {
      this.status = 'running';
      this.startTimeMs = nowMs;
      this.lastKeyTimeMs = nowMs;
    }
  }

  // Record a second sample for timeline chart
  recordSecondSample(secondNum, nowMs = Date.now()) {
    if (this.status !== 'running' && this.status !== 'finished') return;
    const metrics = this.computeMetrics(nowMs);
    this.timeline.push({
      second: secondNum,
      wpm: metrics.netWpm,
      rawWpm: metrics.rawWpm,
      errors: this.secondErrors
    });
    this.secondErrors = 0;
  }

  // Process a raw character input (`char` for Preeti/English/Romanized, or mapped Unicode char for Traditional)
  // Pass `rawAsciiKey` when called from UI so Romanized & analytics know physical key too.
  inputChar(inputChar, nowMs = Date.now(), rawAsciiKey = inputChar) {
    if (this.status === 'finished') return { changed: false };
    const word = this.getCurrentWord();
    if (!word) return { changed: false };

    this.startIfIdle(nowMs);
    const latencyMs = this.lastKeyTimeMs ? Math.min(4000, Math.max(15, nowMs - this.lastKeyTimeMs)) : 0;
    this.lastKeyTimeMs = nowMs;

    let isHit = false;
    let isComposing = false;
    let expectedUnit = '';

    if (this.activeLanguage === 'unicodeRoman') {
      const prevLen = word.typed.length;
      const expectedTargetChar = word.target[prevLen] ?? '';
      expectedUnit = expectedTargetChar;
      const nextText = this.romanComposer.pushChar(rawAsciiKey);
      word.typedRaw = this.romanComposer.raw;
      word.typed = nextText;

      // Determine match vs mid-digraph composition vs error
      if (word.target.startsWith(word.typed)) {
        isHit = true;
      } else if (this.romanComposer.canExtendToMatch(word.target)) {
        isComposing = true;
        isHit = true; // don't penalize partial digraph `k` toward `ख`
      } else {
        isHit = false;
      }
    } else if (this.activeLanguage === 'preeti') {
      const idx = word.typed.length;
      expectedUnit = word.target[idx] ?? '';
      word.typed += inputChar;
      word.typedUnicode = preetiToUnicode(word.typed);
      isHit = idx < word.target.length && inputChar === expectedUnit;
    } else if (this.activeLanguage === 'unicodeTrad') {
      const mapped = mapTraditionalKeyEvent(
        { key: rawAsciiKey, ctrlKey: false, metaKey: false, altKey: false },
        this.config.swapTradHalant
      );
      const outStr = mapped ?? inputChar;
      const idx = word.typed.length;
      expectedUnit = word.target.slice(idx, idx + outStr.length);
      word.typed += outStr;
      word.typedRaw += rawAsciiKey;
      isHit = idx < word.target.length && word.target.startsWith(word.typed);
    } else {
      // English
      const idx = word.typed.length;
      expectedUnit = word.target[idx] ?? '';
      word.typed += inputChar;
      isHit = idx < word.target.length && inputChar === expectedUnit;
    }

    if (!isComposing) {
      this.keystrokesTotal += 1;
      if (isHit) {
        this.keystrokesCorrect += 1;
      } else {
        this.keystrokesIncorrect += 1;
        this.secondErrors += 1;
        word.hadError = true;
      }

      const trackKey = expectedUnit || rawAsciiKey;
      const bigram = this.lastExpectedChar && trackKey ? `${this.lastExpectedChar}→${trackKey}` : null;
      this.keyEvents.push({
        key: trackKey,
        actual: this.activeLanguage === 'preeti' ? inputChar : rawAsciiKey,
        isHit,
        latencyMs,
        bigram
      });
      if (expectedUnit) this.lastExpectedChar = expectedUnit;
    }

    word.isCorrect = word.typed === word.target;

    // Auto-finish on last word when fully and accurately typed (Monkeytype behavior for finite tests)
    const isLastWord = this.currentWordIndex === this.words.length - 1;
    if (!this.isTimed && isLastWord && word.isCorrect) {
      word.completed = true;
      this.finish(nowMs);
      return { changed: true, isHit, isComposing, finished: true };
    }

    return { changed: true, isHit, isComposing, finished: false };
  }

  commitSpace(nowMs = Date.now()) {
    if (this.status !== 'running') return { advanced: false };
    const word = this.getCurrentWord();
    if (!word || !word.typed) return { advanced: false };

    word.completed = true;
    word.isCorrect = word.typed === word.target;
    if (!word.isCorrect) {
      word.hadError = true;
      this.secondErrors += 1;
    }

    // Count space as a keystroke
    this.keystrokesTotal += 1;
    if (word.isCorrect) {
      this.keystrokesCorrect += 1;
    } else {
      this.keystrokesIncorrect += 1;
    }

    if (this.currentWordIndex >= this.words.length - 1) {
      this.finish(nowMs);
      return { advanced: true, finished: true, wasCorrect: word.isCorrect };
    }

    this.currentWordIndex += 1;
    this.romanComposer.reset();
    this.ensureTimeBuffer();

    return { advanced: true, finished: false, wasCorrect: word.isCorrect };
  }

  backspace() {
    if (this.status !== 'running') return false;
    const word = this.getCurrentWord();
    if (!word) return false;

    if (word.typed.length > 0 || (this.activeLanguage === 'unicodeRoman' && this.romanComposer.raw.length > 0)) {
      if (this.activeLanguage === 'unicodeRoman') {
        this.romanComposer.backspace();
        word.typedRaw = this.romanComposer.raw;
        word.typed = this.romanComposer.text;
      } else {
        const chars = Array.from(word.typed);
        chars.pop();
        word.typed = chars.join('');
        if (this.activeLanguage === 'preeti') {
          word.typedUnicode = preetiToUnicode(word.typed);
        } else if (this.activeLanguage === 'unicodeTrad') {
          word.typedRaw = word.typedRaw.slice(0, -1);
        }
      }
      word.isCorrect = word.typed === word.target;
      return true;
    }

    // Step back to previous word if it was incorrect or incomplete (Monkeytype standard)
    if (this.currentWordIndex > 0) {
      const prev = this.words[this.currentWordIndex - 1];
      if (!prev.isCorrect) {
        this.currentWordIndex -= 1;
        prev.completed = false;
        if (this.activeLanguage === 'unicodeRoman') {
          this.romanComposer.replay(prev.typedRaw || '');
        }
        return true;
      }
    }
    return false;
  }

  deleteWord() {
    if (this.status !== 'running') return false;
    const word = this.getCurrentWord();
    if (!word) return false;

    if (word.typed.length > 0 || (this.activeLanguage === 'unicodeRoman' && this.romanComposer.raw.length > 0)) {
      word.typed = '';
      word.typedRaw = '';
      word.typedUnicode = '';
      word.isCorrect = false;
      this.romanComposer.reset();
      return true;
    }

    if (this.currentWordIndex > 0) {
      const prev = this.words[this.currentWordIndex - 1];
      if (!prev.isCorrect) {
        this.currentWordIndex -= 1;
        prev.completed = false;
        prev.typed = '';
        prev.typedRaw = '';
        prev.typedUnicode = '';
        prev.isCorrect = false;
        this.romanComposer.reset();
        return true;
      }
    }
    return false;
  }

  finish(nowMs = Date.now()) {
    if (this.status === 'finished') return;
    if (!this.startTimeMs) this.startTimeMs = nowMs;
    this.endTimeMs = nowMs;
    this.status = 'finished';

    // Mark current partially typed word evaluated if non-empty
    const cur = this.getCurrentWord();
    if (cur && cur.typed.length > 0) {
      cur.completed = true;
      cur.isCorrect = cur.typed === cur.target;
      if (!cur.isCorrect) cur.hadError = true;
    }

    const elapsedSec = Math.max(1, Math.round(this.getElapsedMs(nowMs) / 1000));
    if (this.timeline.length === 0 || this.timeline[this.timeline.length - 1].second < elapsedSec) {
      this.recordSecondSample(elapsedSec, nowMs);
    }
  }

  // Compute exact Monkeytype-aligned metrics + character breakdown + missed words
  computeMetrics(nowMs = Date.now()) {
    const elapsedMs = this.getElapsedMs(nowMs);
    const minutes = Math.max(1 / 60, elapsedMs / 60000);

    let correctChars = 0;
    let incorrectChars = 0;
    let extraChars = 0;
    let missedChars = 0;
    let correctWordCharsWithSpaces = 0;
    let totalTypedWithSpaces = 0;

    const lastProcessed = this.status === 'finished'
      ? this.words.length - 1
      : this.currentWordIndex;

    for (let i = 0; i <= lastProcessed; i += 1) {
      const w = this.words[i];
      if (!w) break;
      const isCurrentActive = i === this.currentWordIndex && !w.completed;
      if (isCurrentActive && w.typed.length === 0) break;

      const tArr = Array.from(w.target);
      const uArr = Array.from(w.typed);
      const minLen = Math.min(tArr.length, uArr.length);

      let wordMatchedPrefix = 0;
      let wordHasMismatch = false;
      for (let j = 0; j < minLen; j += 1) {
        if (tArr[j] === uArr[j]) {
          correctChars += 1;
          if (!wordHasMismatch) wordMatchedPrefix += 1;
        } else {
          incorrectChars += 1;
          wordHasMismatch = true;
        }
      }

      if (uArr.length > tArr.length) {
        extraChars += uArr.length - tArr.length;
        wordHasMismatch = true;
      } else if (w.completed && uArr.length < tArr.length) {
        missedChars += tArr.length - uArr.length;
        wordHasMismatch = true;
      }

      totalTypedWithSpaces += uArr.length + (w.completed ? 1 : 0);

      if (w.completed && w.typed === w.target) {
        correctWordCharsWithSpaces += tArr.length + (i < lastProcessed ? 1 : 0);
      } else if (isCurrentActive && !wordHasMismatch) {
        correctWordCharsWithSpaces += wordMatchedPrefix;
      }
    }

    const rawWpm = this.startTimeMs ? Math.round((totalTypedWithSpaces / 5) / minutes) : 0;
    const netWpm = this.startTimeMs ? Math.max(0, Math.round((correctWordCharsWithSpaces / 5) / minutes)) : 0;
    const accuracy = this.keystrokesTotal > 0
      ? Math.round((this.keystrokesCorrect / this.keystrokesTotal) * 100)
      : 100;

    // Consistency from per-second raw WPM CV
    let consistency = 100;
    if (this.timeline.length >= 2) {
      const vals = this.timeline.map((s) => s.rawWpm);
      const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
      if (mean > 0) {
        const variance = vals.reduce((acc, v) => acc + (v - mean) ** 2, 0) / vals.length;
        const cv = (Math.sqrt(variance) / mean) * 100;
        consistency = Math.max(0, Math.min(100, Math.round(100 - cv)));
      }
    }

    const missedWords = [];
    const seenMissed = new Set();
    for (const w of this.words) {
      if ((w.completed && !w.isCorrect) || w.hadError) {
        if (!seenMissed.has(w.displayUnicode)) {
          seenMissed.add(w.displayUnicode);
          missedWords.push(w.displayUnicode);
        }
      }
    }

    return {
      elapsedSeconds: Math.round(elapsedMs / 1000),
      netWpm,
      rawWpm,
      accuracy,
      consistency,
      chars: {
        correct: correctChars,
        incorrect: incorrectChars,
        extra: extraChars,
        missed: missedChars
      },
      missedWords,
      benchmark: evaluateLokSewaBenchmark(this.activeLanguage, netWpm, accuracy)
    };
  }

  // Compute which physical key on the On-Screen Keyboard is the next expected target
  getNextKeyboardTarget() {
    const word = this.getCurrentWord();
    if (!word || this.status === 'finished') return null;

    if (word.typed === word.target) {
      return getEnglishKeyTarget(' ');
    }

    if (this.activeLanguage === 'english') {
      const ch = word.target[word.typed.length];
      return ch ? getEnglishKeyTarget(ch) : getEnglishKeyTarget(' ');
    }

    if (this.activeLanguage === 'preeti') {
      // Find longest matching prefix so if typed diverged, tell user Backspace
      if (!word.target.startsWith(word.typed)) {
        return { code: 'Backspace', shift: false, shiftSide: null, alt: false, label: 'Backspace', finger: 'r-pinky', isBackspace: true };
      }
      const nextPreeti = word.target[word.typed.length];
      return nextPreeti ? getPreetiKeyTarget(nextPreeti) : getEnglishKeyTarget(' ');
    }

    if (this.activeLanguage === 'unicodeTrad') {
      if (!word.target.startsWith(word.typed)) {
        return { code: 'Backspace', shift: false, shiftSide: null, alt: false, label: 'Backspace', finger: 'r-pinky', isBackspace: true };
      }
      const remaining = word.target.slice(word.typed.length);
      return remaining
        ? getTraditionalNextKeyTarget(remaining, this.config.swapTradHalant)
        : getEnglishKeyTarget(' ');
    }

    // unicodeRoman
    const isPrefix = word.target.startsWith(word.typed) || this.romanComposer.canExtendToMatch(word.target);
    if (!isPrefix) {
      return { code: 'Backspace', shift: false, shiftSide: null, alt: false, label: 'Backspace', finger: 'r-pinky', isBackspace: true };
    }
    return getRomanizedNextKeyTarget(word.typedRaw || '', word.target) || getEnglishKeyTarget(' ');
  }
}

export { unicodeToPreeti, unicodeToTradKeys, unicodeToRomanKeys };
