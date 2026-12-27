// 3-line rolling typing canvas renderer, smooth caret positioning,
// Devanagari Akshara-level coloring, and live composition/keystroke helper strip.

import { preetiToUnicode } from '../keymaps/preeti.js';
import { unicodeToTradKeys } from '../keymaps/unicodeTrad.js';
import { unicodeToRomanKeys } from '../keymaps/unicodeRoman.js';

export class CanvasView {
  constructor(elements) {
    this.typingBox = elements.typingBox;
    this.viewport = elements.viewport;
    this.inner = elements.inner;
    this.caret = elements.caret;
    this.liveCounter = elements.liveCounter;
    this.liveWpm = elements.liveWpm;
    this.liveAcc = elements.liveAcc;
    this.contextLabel = elements.contextLabel;
    this.helperStrip = elements.helperStrip;
    this.helperContent = elements.helperContent;
    this.bridgePanel = elements.bridgePanel;
    this.lineOffsetPx = 0;
  }

  applyPreferences({ fontSize, caretStyle, activeLanguage, usePreetiTtf }) {
    this.typingBox.className = `typing-box font-${fontSize || 'md'}`;
    this.caret.className = `caret style-${caretStyle || 'line'}`;

    const isNepali = activeLanguage !== 'english';
    this.inner.classList.toggle('lang-nepali', isNepali);
    this.inner.classList.toggle('lang-preeti-ttf', activeLanguage === 'preeti' && Boolean(usePreetiTtf));
  }

  renderWords(session, opts = {}) {
    const { usePreetiTtf = false } = opts;
    const isPreetiTtf = session.activeLanguage === 'preeti' && usePreetiTtf;
    const frag = document.createDocumentFragment();

    session.words.forEach((word, wIdx) => {
      const wordEl = document.createElement('div');
      wordEl.className = 'word';
      wordEl.dataset.wordIndex = String(wIdx);
      if (word.completed && !word.isCorrect) {
        wordEl.classList.add('error-word');
      }

      if (session.activeLanguage === 'english' || isPreetiTtf) {
        this.renderLinearWord(wordEl, word, wIdx === session.currentWordIndex);
      } else if (session.activeLanguage === 'preeti') {
        this.renderAksharaPreetiWord(wordEl, word, wIdx === session.currentWordIndex);
      } else {
        this.renderAksharaUnicodeWord(wordEl, word, session, wIdx === session.currentWordIndex);
      }

      frag.appendChild(wordEl);
    });

    this.inner.replaceChildren(frag);
    this.updateScrollAndCaret(session, opts);
    this.renderHelperStrip(session, opts);
  }

  renderLinearWord(wordEl, word, isCurrent) {
    const tArr = Array.from(word.target);
    const uArr = Array.from(word.typed);

    tArr.forEach((ch, idx) => {
      const span = document.createElement('span');
      span.className = 'unit';
      span.textContent = ch;
      if (idx < uArr.length) {
        span.classList.add(uArr[idx] === ch ? 'correct' : 'incorrect');
        if (idx === uArr.length - 1 && isCurrent) span.dataset.caretAnchor = 'after';
      } else if (idx === uArr.length && isCurrent) {
        span.dataset.caretAnchor = 'before';
      } else if (word.completed && idx >= uArr.length) {
        span.classList.add('missed');
      }
      wordEl.appendChild(span);
    });

    if (uArr.length > tArr.length) {
      for (let i = tArr.length; i < uArr.length; i += 1) {
        const extra = document.createElement('span');
        extra.className = 'unit extra';
        extra.textContent = uArr[i];
        if (isCurrent && i === uArr.length - 1) extra.dataset.caretAnchor = 'after';
        wordEl.appendChild(extra);
      }
    }

    if (isCurrent && uArr.length === 0 && wordEl.firstChild) {
      wordEl.firstChild.dataset.caretAnchor = 'before';
    }
  }

  renderAksharaPreetiWord(wordEl, word, isCurrent) {
    const typed = word.typed || '';
    const segments = word.segments;
    let caretPlaced = false;

    segments.forEach((seg, sIdx) => {
      const span = document.createElement('span');
      span.className = 'unit';
      span.textContent = seg.unicode;

      if (typed.length >= seg.end) {
        const slice = typed.slice(seg.start, seg.end);
        const targetSlice = word.target.slice(seg.start, seg.end);
        span.classList.add(slice === targetSlice ? 'correct' : 'incorrect');
        if (isCurrent && sIdx === segments.length - 1 && typed.length === word.target.length) {
          span.dataset.caretAnchor = 'after';
          caretPlaced = true;
        }
      } else if (typed.length > seg.start) {
        const partialTyped = typed.slice(seg.start);
        const targetPrefix = word.target.slice(seg.start, seg.start + partialTyped.length);
        span.classList.add(partialTyped === targetPrefix ? 'partial' : 'incorrect');
        if (isCurrent) {
          span.dataset.caretAnchor = 'inside';
          caretPlaced = true;
        }
      } else {
        if (word.completed) span.classList.add('missed');
        if (isCurrent && !caretPlaced && typed.length === seg.start) {
          span.dataset.caretAnchor = 'before';
          caretPlaced = true;
        }
      }

      wordEl.appendChild(span);
    });

    if (typed.length > word.target.length) {
      const extraRaw = typed.slice(word.target.length);
      const extraSpan = document.createElement('span');
      extraSpan.className = 'unit extra';
      extraSpan.textContent = preetiToUnicode(extraRaw) || extraRaw;
      if (isCurrent) extraSpan.dataset.caretAnchor = 'after';
      wordEl.appendChild(extraSpan);
    }

    if (isCurrent && !caretPlaced && wordEl.firstChild) {
      wordEl.firstChild.dataset.caretAnchor = 'before';
    }
  }

  renderAksharaUnicodeWord(wordEl, word, session, isCurrent) {
    const typed = word.typed || '';
    const segments = word.segments;
    let caretPlaced = false;
    const isComposingRoman =
      isCurrent &&
      session.activeLanguage === 'unicodeRoman' &&
      session.romanComposer.canExtendToMatch(word.target);

    segments.forEach((seg, sIdx) => {
      const span = document.createElement('span');
      span.className = 'unit';
      span.textContent = seg.unicode;

      if (typed.length >= seg.end) {
        const slice = typed.slice(seg.start, seg.end);
        const targetSlice = word.target.slice(seg.start, seg.end);
        if (slice === targetSlice) {
          span.classList.add('correct');
        } else if (isComposingRoman && sIdx === segments.length - 1) {
          span.classList.add('partial');
        } else {
          span.classList.add('incorrect');
        }
        if (isCurrent && sIdx === segments.length - 1 && typed.length === word.target.length) {
          span.dataset.caretAnchor = 'after';
          caretPlaced = true;
        }
      } else if (typed.length > seg.start) {
        const partialTyped = typed.slice(seg.start);
        const targetPrefix = word.target.slice(seg.start, seg.start + partialTyped.length);
        if (partialTyped === targetPrefix || isComposingRoman) {
          span.classList.add('partial');
        } else {
          span.classList.add('incorrect');
        }
        if (isCurrent) {
          span.dataset.caretAnchor = 'inside';
          caretPlaced = true;
        }
      } else {
        if (word.completed) span.classList.add('missed');
        if (isCurrent && !caretPlaced) {
          span.dataset.caretAnchor = 'before';
          caretPlaced = true;
        }
      }

      wordEl.appendChild(span);
    });

    if (typed.length > word.target.length && !isComposingRoman) {
      const extraSpan = document.createElement('span');
      extraSpan.className = 'unit extra';
      extraSpan.textContent = typed.slice(word.target.length);
      if (isCurrent) extraSpan.dataset.caretAnchor = 'after';
      wordEl.appendChild(extraSpan);
    }

    if (isCurrent && !caretPlaced && wordEl.firstChild) {
      wordEl.firstChild.dataset.caretAnchor = 'before';
    }
  }

  updateScrollAndCaret(session, opts = {}) {
    const activeWordEl = this.inner.querySelector(`.word[data-word-index="${session.currentWordIndex}"]`);
    if (!activeWordEl) return;

    const lineHeight = parseFloat(getComputedStyle(this.typingBox).getPropertyValue('--type-lh')) || 46;
    const wordTop = activeWordEl.offsetTop;
    const currentLine = Math.round(wordTop / lineHeight);
    const targetScrollLines = Math.max(0, currentLine - 1);
    const offset = targetScrollLines * lineHeight;
    this.lineOffsetPx = offset;
    this.inner.style.transform = `translateY(-${offset}px)`;

    // Position caret accurately against anchored unit
    const anchor =
      activeWordEl.querySelector('[data-caret-anchor]') ||
      activeWordEl.firstElementChild ||
      activeWordEl;

    const anchorMode = anchor.dataset?.caretAnchor || 'before';
    const wordLeft = activeWordEl.offsetLeft;
    const unitLeft = anchor === activeWordEl ? 0 : anchor.offsetLeft;
    const unitWidth = anchor.offsetWidth || 14;
    const unitHeight = anchor.offsetHeight || lineHeight * 0.72;
    const caretStyle = opts.caretStyle || 'line';

    let x = wordLeft + unitLeft;
    if (anchorMode === 'after') {
      x += unitWidth;
    } else if (anchorMode === 'inside' && caretStyle !== 'block') {
      x += Math.min(unitWidth * 0.45, 10);
    }

    const y = activeWordEl.offsetTop - offset + Math.max(4, (lineHeight - unitHeight) / 2);

    this.caret.classList.remove('hidden');
    this.caret.classList.toggle('idle', session.status === 'idle');

    if (caretStyle === 'block') {
      this.caret.style.width = `${Math.max(12, anchorMode === 'after' ? 12 : unitWidth)}px`;
      this.caret.style.height = `${Math.max(24, unitHeight)}px`;
      this.caret.style.transform = `translate(${x}px, ${y}px)`;
    } else if (caretStyle === 'underline') {
      this.caret.style.width = `${Math.max(12, anchorMode === 'after' ? 12 : unitWidth)}px`;
      this.caret.style.transform = `translate(${x}px, ${y + unitHeight - 2}px)`;
    } else {
      this.caret.style.width = '2.5px';
      this.caret.style.height = `${Math.max(22, unitHeight)}px`;
      this.caret.style.transform = `translate(${x}px, ${y}px)`;
    }
  }

  updateLiveHud(session) {
    if (session.config.mode === 'time') {
      const rem = session.getRemainingSeconds();
      this.liveCounter.textContent = `${rem}`;
    } else {
      this.liveCounter.textContent = `${session.currentWordIndex}/${session.words.length}`;
    }

    const m = session.computeMetrics();
    this.liveWpm.textContent = session.status === 'idle' ? '—' : `${m.netWpm}`;
    this.liveAcc.textContent = session.status === 'idle' ? '—' : `${m.accuracy}%`;
    this.contextLabel.textContent = session.meta?.title || '';
  }

  renderHelperStrip(session, opts = {}) {
    const { showPreetiHint = true, showLivePreview = true } = opts;
    const word = session.getCurrentWord();
    if (!word || (!showPreetiHint && !showLivePreview) || session.activeLanguage === 'english') {
      this.helperStrip.classList.add('hidden');
      return;
    }

    this.helperStrip.classList.remove('hidden');
    const parts = [];

    if (showPreetiHint) {
      let keySeq = '';
      if (session.activeLanguage === 'preeti') keySeq = word.target;
      else if (session.activeLanguage === 'unicodeTrad') keySeq = unicodeToTradKeys(word.target, session.config.swapTradHalant);
      else if (session.activeLanguage === 'unicodeRoman') keySeq = unicodeToRomanKeys(word.target);

      const nextTarget = session.getNextKeyboardTarget();
      const nextHint = nextTarget?.hintText || (nextTarget?.isBackspace ? 'Backspace' : 'Space');
      parts.push(
        `<span class="helper-item">Word keys: <span class="helper-pill">${escapeHtml(keySeq)}</span></span>`,
        `<span class="helper-item">Next key: <span class="helper-pill">${escapeHtml(nextHint)}</span></span>`
      );
    }

    if (showLivePreview) {
      let preview = '';
      if (session.activeLanguage === 'preeti') {
        preview = word.typedUnicode || (word.typed ? preetiToUnicode(word.typed) : '—');
      } else if (session.activeLanguage === 'unicodeRoman') {
        preview = `${word.typedRaw || '—'} → ${word.typed || '—'}`;
      } else {
        preview = word.typed || '—';
      }
      parts.push(
        `<span class="helper-item">Live output: <span class="helper-unicode">${escapeHtml(preview)}</span></span>`
      );
    }

    this.helperContent.innerHTML = parts.join('');
  }
}

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
