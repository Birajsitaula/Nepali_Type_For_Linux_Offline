// 3-line rolling typing canvas renderer with O(1) incremental per-word DOM updates,
// cached layout metrics, smooth caret positioning, and live helper strip.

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

    this.wordEls = [];
    this.lineOffsetPx = -1;
    this.cachedLineHeight = 46;
    this.lastFontSize = null;
    this.lastCaretStyle = null;
    this.lastHelperWordIdx = -1;
    this.helperNodes = null;
  }

  measureLineHeight() {
    const val = parseFloat(getComputedStyle(this.typingBox).getPropertyValue('--type-lh'));
    if (val > 0) this.cachedLineHeight = val;
    return this.cachedLineHeight;
  }

  applyPreferences({ fontSize, caretStyle, activeLanguage, usePreetiTtf }) {
    const nextSize = fontSize || 'md';
    if (this.lastFontSize !== nextSize) {
      this.typingBox.className = `typing-box font-${nextSize}`;
      this.lastFontSize = nextSize;
      this.measureLineHeight();
    }

    const nextCaret = caretStyle || 'line';
    if (this.lastCaretStyle !== nextCaret) {
      const isIdle = this.caret.classList.contains('idle');
      const isHidden = this.caret.classList.contains('hidden');
      this.caret.className = `caret style-${nextCaret}${isIdle ? ' idle' : ''}${isHidden ? ' hidden' : ''}`;
      this.lastCaretStyle = nextCaret;
    }

    const isNepali = activeLanguage !== 'english';
    this.inner.classList.toggle('lang-nepali', isNepali);
    this.inner.classList.toggle('lang-preeti-ttf', activeLanguage === 'preeti' && Boolean(usePreetiTtf));
  }

  // Full word list build (called once on session start / font-mode change)
  renderWords(session, opts = {}) {
    const frag = document.createDocumentFragment();
    this.wordEls = [];
    this.lineOffsetPx = -1;
    this.lastHelperWordIdx = -1;

    session.words.forEach((word, wIdx) => {
      const wordEl = document.createElement('div');
      wordEl.className = 'word';
      wordEl.dataset.wordIndex = String(wIdx);
      this.populateWordElement(wordEl, word, session, wIdx === session.currentWordIndex, opts);
      this.wordEls.push(wordEl);
      frag.appendChild(wordEl);
    });

    this.inner.replaceChildren(frag);
    this.measureLineHeight();
    this.updateScrollAndCaret(session, opts);
    this.renderHelperStrip(session, opts);
  }

  // Incremental O(1) update: only updates changed word(s) + appends any buffered time-mode words
  syncWordChanges(session, indicesToUpdate, opts = {}) {
    if (session.words.length > this.wordEls.length) {
      const frag = document.createDocumentFragment();
      for (let wIdx = this.wordEls.length; wIdx < session.words.length; wIdx += 1) {
        const wordEl = document.createElement('div');
        wordEl.className = 'word';
        wordEl.dataset.wordIndex = String(wIdx);
        this.populateWordElement(wordEl, session.words[wIdx], session, wIdx === session.currentWordIndex, opts);
        this.wordEls.push(wordEl);
        frag.appendChild(wordEl);
      }
      this.inner.appendChild(frag);
    }

    const seen = new Set();
    for (const wIdx of indicesToUpdate) {
      if (wIdx == null || wIdx < 0 || wIdx >= this.wordEls.length || seen.has(wIdx)) continue;
      seen.add(wIdx);
      const wordEl = this.wordEls[wIdx];
      const word = session.words[wIdx];
      this.populateWordElement(wordEl, word, session, wIdx === session.currentWordIndex, opts);
    }

    this.updateScrollAndCaret(session, opts);
    this.renderHelperStrip(session, opts);
  }

  populateWordElement(wordEl, word, session, isCurrent, opts = {}) {
    const isPreetiTtf = session.activeLanguage === 'preeti' && Boolean(opts.usePreetiTtf);
    wordEl.classList.toggle('error-word', Boolean(word.completed && !word.isCorrect));

    const frag = document.createDocumentFragment();
    if (session.activeLanguage === 'english' || isPreetiTtf) {
      this.fillLinearWord(frag, word, isCurrent);
    } else if (session.activeLanguage === 'preeti') {
      this.fillAksharaPreetiWord(frag, word, isCurrent);
    } else {
      this.fillAksharaUnicodeWord(frag, word, session, isCurrent);
    }
    wordEl.replaceChildren(frag);
  }

  fillLinearWord(frag, word, isCurrent) {
    const tArr = Array.from(word.target);
    const uArr = Array.from(word.typed);
    let firstSpan = null;

    tArr.forEach((ch, idx) => {
      const span = document.createElement('span');
      span.className = 'unit';
      span.textContent = ch;
      if (!firstSpan) firstSpan = span;

      if (idx < uArr.length) {
        span.classList.add(uArr[idx] === ch ? 'correct' : 'incorrect');
        if (idx === uArr.length - 1 && isCurrent && uArr.length <= tArr.length) {
          span.dataset.caretAnchor = 'after';
        }
      } else if (idx === uArr.length && isCurrent) {
        span.dataset.caretAnchor = 'before';
      } else if (word.completed && idx >= uArr.length) {
        span.classList.add('missed');
      }
      frag.appendChild(span);
    });

    if (uArr.length > tArr.length) {
      for (let i = tArr.length; i < uArr.length; i += 1) {
        const extra = document.createElement('span');
        extra.className = 'unit extra';
        extra.textContent = uArr[i];
        if (isCurrent && i === uArr.length - 1) extra.dataset.caretAnchor = 'after';
        frag.appendChild(extra);
      }
    }

    if (isCurrent && uArr.length === 0 && firstSpan) {
      firstSpan.dataset.caretAnchor = 'before';
    }
  }

  fillAksharaPreetiWord(frag, word, isCurrent) {
    const typed = word.typed || '';
    const segments = word.segments;
    let caretPlaced = false;
    let firstSpan = null;

    segments.forEach((seg, sIdx) => {
      const span = document.createElement('span');
      span.className = 'unit';
      span.textContent = seg.unicode;
      if (!firstSpan) firstSpan = span;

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

      frag.appendChild(span);
    });

    if (typed.length > word.target.length) {
      const extraRaw = typed.slice(word.target.length);
      const extraSpan = document.createElement('span');
      extraSpan.className = 'unit extra';
      extraSpan.textContent = preetiToUnicode(extraRaw) || extraRaw;
      if (isCurrent) extraSpan.dataset.caretAnchor = 'after';
      frag.appendChild(extraSpan);
    }

    if (isCurrent && !caretPlaced && firstSpan) {
      firstSpan.dataset.caretAnchor = 'before';
    }
  }

  fillAksharaUnicodeWord(frag, word, session, isCurrent) {
    const typed = word.typed || '';
    const segments = word.segments;
    let caretPlaced = false;
    let firstSpan = null;
    const isComposingRoman =
      isCurrent &&
      session.activeLanguage === 'unicodeRoman' &&
      session.romanComposer.canExtendToMatch(word.target);

    segments.forEach((seg, sIdx) => {
      const span = document.createElement('span');
      span.className = 'unit';
      span.textContent = seg.unicode;
      if (!firstSpan) firstSpan = span;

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

      frag.appendChild(span);
    });

    if (typed.length > word.target.length && !isComposingRoman) {
      const extraSpan = document.createElement('span');
      extraSpan.className = 'unit extra';
      extraSpan.textContent = typed.slice(word.target.length);
      if (isCurrent) extraSpan.dataset.caretAnchor = 'after';
      frag.appendChild(extraSpan);
    }

    if (isCurrent && !caretPlaced && firstSpan) {
      firstSpan.dataset.caretAnchor = 'before';
    }
  }

  updateScrollAndCaret(session, opts = {}) {
    const activeWordEl = this.wordEls[session.currentWordIndex];
    if (!activeWordEl) return;

    const lineHeight = this.cachedLineHeight || 46;
    const wordTop = activeWordEl.offsetTop;
    const currentLine = Math.round(wordTop / lineHeight);
    const targetScrollLines = Math.max(0, currentLine - 1);
    const offset = targetScrollLines * lineHeight;

    if (offset !== this.lineOffsetPx) {
      this.lineOffsetPx = offset;
      this.inner.style.transform = `translateY(-${offset}px)`;
    }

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

    const y = wordTop - offset + Math.max(4, (lineHeight - unitHeight) / 2);

    this.caret.classList.remove('hidden');
    this.caret.classList.toggle('idle', session.status === 'idle');

    if (caretStyle === 'block') {
      this.caret.style.width = `${Math.max(12, anchorMode === 'after' ? 12 : unitWidth)}px`;
      this.caret.style.height = `${Math.max(24, unitHeight)}px`;
      this.caret.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    } else if (caretStyle === 'underline') {
      this.caret.style.width = `${Math.max(12, anchorMode === 'after' ? 12 : unitWidth)}px`;
      this.caret.style.transform = `translate3d(${x}px, ${y + unitHeight - 2}px, 0)`;
    } else {
      this.caret.style.width = '2.5px';
      this.caret.style.height = `${Math.max(22, unitHeight)}px`;
      this.caret.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }
  }

  updateCounterOnly(session) {
    if (session.isTimed) {
      const left = session.getRemainingSeconds();
      this.liveCounter.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
      this.liveCounter.style.setProperty('--progress', `${100 * left / session.config.timeLimit}%`);
    } else {
      this.liveCounter.style.setProperty('--progress', `${100 * session.currentWordIndex / session.words.length}%`);
      this.liveCounter.textContent = `${session.currentWordIndex}/${session.words.length}`;
    }
  }

  updateLiveHud(session) {
    this.updateCounterOnly(session);
    const m = session.computeMetrics();
    this.liveWpm.textContent = session.status === 'idle' ? '—' : `${m.netWpm}`;
    this.liveAcc.textContent = session.status === 'idle' ? '—' : `${m.accuracy}%`;
    this.contextLabel.textContent = session.meta?.title?.replace('loksewa', '· Lok Sewa').replace('common', '· Common') || '';
  }

  ensureHelperNodes() {
    if (this.helperNodes) return this.helperNodes;
    this.helperContent.innerHTML = '';

    const makeItem = (labelText, pillClass) => {
      const wrap = document.createElement('span');
      wrap.className = 'helper-item';
      const lbl = document.createTextNode(`${labelText} `);
      const val = document.createElement('span');
      val.className = pillClass;
      wrap.append(lbl, val);
      this.helperContent.appendChild(wrap);
      return { wrap, val };
    };

    const wordKeys = makeItem('Word keys:', 'helper-pill');
    const nextKey = makeItem('Next key:', 'helper-pill');
    const liveOut = makeItem('Live output:', 'helper-unicode');

    this.helperNodes = { wordKeys, nextKey, liveOut };
    return this.helperNodes;
  }

  renderHelperStrip(session, opts = {}) {
    const { showPreetiHint = true, showLivePreview = true } = opts;
    const word = session.getCurrentWord();
    if (!word || (!showPreetiHint && !showLivePreview) || session.activeLanguage === 'english') {
      this.helperStrip.classList.add('hidden');
      return;
    }

    this.helperStrip.classList.remove('hidden');
    const nodes = this.ensureHelperNodes();

    nodes.wordKeys.wrap.style.display = showPreetiHint ? 'inline-flex' : 'none';
    nodes.nextKey.wrap.style.display = showPreetiHint ? 'inline-flex' : 'none';
    nodes.liveOut.wrap.style.display = showLivePreview ? 'inline-flex' : 'none';

    if (showPreetiHint) {
      if (this.lastHelperWordIdx !== session.currentWordIndex) {
        let keySeq = '';
        if (session.activeLanguage === 'preeti') keySeq = word.target;
        else if (session.activeLanguage === 'unicodeTrad') keySeq = unicodeToTradKeys(word.target, session.config.swapTradHalant);
        else if (session.activeLanguage === 'unicodeRoman') keySeq = unicodeToRomanKeys(word.target);
        nodes.wordKeys.val.textContent = keySeq;
        this.lastHelperWordIdx = session.currentWordIndex;
      }

      const nextTarget = session.getNextKeyboardTarget();
      nodes.nextKey.val.textContent = nextTarget?.hintText || (nextTarget?.isBackspace ? 'Backspace' : 'Space');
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
      nodes.liveOut.val.textContent = preview;
    }
  }
}

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
