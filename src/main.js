// Typesala main application bootstrap and orchestrator.

import { StorageManager } from './engine/storage.js';
import { soundEngine } from './engine/audioFx.js';
import {
  TypingSession,
  TIME_OPTIONS,
  WORD_COUNT_OPTIONS,
  unicodeToPreeti,
  unicodeToTradKeys
} from './engine/typingEngine.js';
import { GUIDED_LESSONS, BRIDGE_DRILLS } from './data/lessons.js';
import { NEPALI_COMMON_WORDS, NEPALI_LOKSEWA_TERMS } from './data/nepaliWords.js';
import { ENGLISH_EXTENDED, ENGLISH_LOKSEWA_IT } from './data/englishWords.js';
import { mapPreetiKeyEvent } from './keymaps/preeti.js';
import { CanvasView, escapeHtml } from './ui/canvasView.js';
import { KeyboardView } from './ui/keyboardView.js';
import { PaletteView } from './ui/paletteView.js';
import { ModalManager, renderResultsView, THEMES, LANGUAGES } from './ui/modalsView.js';

class TypesalaApp {
  constructor() {
    this.storage = new StorageManager();
    this.preetiFontLoaded = false;
    this.altNumpadBuffer = '';
    this.lastTabTime = 0;
    this.timerHandle = null;
    this.lastRecordedSecond = 0;
    this.zenIdleTimer = null;
    this.lastMousePos = { x: -1, y: -1 };
    this.lastBridgeStateSig = '';
    this.lastPracticeWords = null;
    this.bridgeCycleAlternating = false;

    this.dom = {
      shell: document.getElementById('appShell'),
      modeBar: document.getElementById('modeBar'),
      subBar: document.getElementById('subBar'),
      bridgePanel: document.getElementById('bridgePanel'),
      typingSection: document.getElementById('typingSection'),
      resultsView: document.getElementById('resultsView'),
      typingBox: document.getElementById('typingBox'),
      viewport: document.getElementById('wordsViewport'),
      inner: document.getElementById('wordsInner'),
      caret: document.getElementById('caret'),
      liveCounter: document.getElementById('liveCounter'),
      liveWpm: document.getElementById('liveWpm'),
      liveAcc: document.getElementById('liveAcc'),
      contextLabel: document.getElementById('contextLabel'),
      helperStrip: document.getElementById('helperStrip'),
      helperContent: document.getElementById('helperContent'),
      kbdDock: document.getElementById('keyboardDock'),
      kbdLegend: document.getElementById('fingerLegend'),
      kbdGrid: document.getElementById('keyboardGrid'),
      restartBtn: document.getElementById('restartBtn'),
      repeatBtn: document.getElementById('repeatBtn'),
      toggleKbdBtn: document.getElementById('toggleKbdBtn'),
      keymapBtn: document.getElementById('keymapBtn'),
      analyticsBtn: document.getElementById('analyticsBtn'),
      settingsBtn: document.getElementById('settingsBtn'),
      paletteBtn: document.getElementById('paletteBtn'),
      paletteBackdrop: document.getElementById('paletteBackdrop'),
      paletteInput: document.getElementById('paletteInput'),
      paletteList: document.getElementById('paletteList'),
      modalBackdrop: document.getElementById('modalBackdrop'),
      modalTitle: document.getElementById('modalTitle'),
      modalBody: document.getElementById('modalBody'),
      modalCloseBtn: document.getElementById('modalCloseBtn'),
      toast: document.getElementById('toast'),
      hiddenInput: document.getElementById('hiddenInput')
    };

    this.canvas = new CanvasView({
      typingBox: this.dom.typingBox,
      viewport: this.dom.viewport,
      inner: this.dom.inner,
      caret: this.dom.caret,
      liveCounter: this.dom.liveCounter,
      liveWpm: this.dom.liveWpm,
      liveAcc: this.dom.liveAcc,
      contextLabel: this.dom.contextLabel,
      helperStrip: this.dom.helperStrip,
      helperContent: this.dom.helperContent,
      bridgePanel: this.dom.bridgePanel
    });

    this.keyboard = new KeyboardView(this.dom.kbdDock, this.dom.kbdLegend, this.dom.kbdGrid);
    this.palette = new PaletteView(this.dom.paletteBackdrop, this.dom.paletteInput, this.dom.paletteList);
    this.modal = new ModalManager(
      this.dom.modalBackdrop,
      this.dom.modalTitle,
      this.dom.modalBody,
      () => this.focusTypingStage()
    );

    this.bindEvents();
    this.applyThemeAndSettings();
    this.detectPreetiFont();
    this.startNewSession();
  }

  async detectPreetiFont() {
    const s = this.storage.getSettings();
    if (s.customPreetiFontDataUrl && typeof FontFace !== 'undefined') {
      try {
        const ff = new FontFace('PreetiLocal', `url(${s.customPreetiFontDataUrl})`);
        await ff.load();
        document.fonts.add(ff);
        this.preetiFontLoaded = true;
        this.refreshCanvasAndKeyboard();
        return;
      } catch {
        // Ignore broken custom font dataURL
      }
    }
    if (document.fonts && typeof document.fonts.load === 'function') {
      try {
        const loaded = await document.fonts.load('16px PreetiLocal');
        this.preetiFontLoaded = loaded.some((f) => f.status === 'loaded');
        this.refreshCanvasAndKeyboard();
      } catch {
        this.preetiFontLoaded = false;
      }
    }
  }

  shouldUsePreetiTtf() {
    const s = this.storage.getSettings();
    if (s.preetiRenderMode === 'unicode') return false;
    if (s.preetiRenderMode === 'ttf') return true;
    return this.preetiFontLoaded;
  }

  applyThemeAndSettings() {
    const s = this.storage.getSettings();
    document.documentElement.setAttribute('data-theme', s.theme || 'serika-dark');
    soundEngine.configure({ profile: s.soundProfile, volume: s.soundVolume });
    this.keyboard.setVisible(Boolean(s.showKeyboard));
    this.dom.toggleKbdBtn.classList.toggle('active', Boolean(s.showKeyboard));
    this.renderModeBar();
  }

  updateSetting(patch, restart = false) {
    this.storage.updateSettings(patch);
    this.applyThemeAndSettings();
    if (restart) {
      this.startNewSession();
    } else {
      this.refreshCanvasAndKeyboard();
    }
  }

  renderModeBar() {
    const s = this.storage.getSettings();
    const modes = [
      { id: 'time', label: 'Timed practice' },
      { id: 'mock', label: 'Mock test' },
      { id: 'words', label: 'Words' },
      { id: 'lessons', label: 'Lessons' },
      { id: 'bridge', label: 'Bridge' },
      { id: 'custom', label: 'Custom' }
    ];

    let subOptionsHtml = '';
    if (s.mode === 'time') {
      subOptionsHtml = TIME_OPTIONS.map(
        (t) => `<button type="button" class="mode-btn${s.timeLimit === t.value ? ' active' : ''}" data-time="${t.value}">${t.label}</button>`
      ).join('');
    } else if (s.mode === 'mock') {
      subOptionsHtml = '<strong>5 min</strong>';
    } else if (s.mode === 'words') {
      subOptionsHtml = WORD_COUNT_OPTIONS.map(
        (w) => `<button type="button" class="mode-btn${s.wordCount === w ? ' active' : ''}" data-words="${w}">${w}</button>`
      ).join('');
    } else if (s.mode === 'lessons') {
      subOptionsHtml = `
        <select id="lessonSelect" class="select-pill" aria-label="Select guided lesson">
          ${GUIDED_LESSONS.map((l) => `<option value="${l.id}"${s.lessonId === l.id ? ' selected' : ''}>${l.order}. ${escapeHtml(l.title)} — ${escapeHtml(l.badge)}</option>`).join('')}
        </select>
      `;
    } else if (s.mode === 'bridge') {
      subOptionsHtml = `
        <select id="bridgeSelect" class="select-pill" aria-label="Select bridge drill">
          ${BRIDGE_DRILLS.map((b) => `<option value="${b.id}"${s.bridgeId === b.id ? ' selected' : ''}>${escapeHtml(b.title)}</option>`).join('')}
        </select>
      `;
    } else if (s.mode === 'custom') {
      subOptionsHtml = `<button type="button" class="mode-btn active" id="editCustomBtn">Edit Custom Text</button>`;
    }

    this.dom.modeBar.innerHTML = `
      <div class="mode-group" role="group" aria-label="Typing layout">
        ${LANGUAGES.map((l) => `<button type="button" class="mode-btn${s.language === l.id ? ' active' : ''}" data-lang="${l.id}">${escapeHtml(l.label.replace(' (Remington)', '').replace(/[()]/g, ''))}</button>`).join('')}
      </div>
      <div class="mode-group" role="group" aria-label="Test mode">
        ${modes.map((m) => `<button type="button" class="mode-btn${s.mode === m.id ? ' active' : ''}" data-mode="${m.id}">${escapeHtml(m.label)}</button>`).join('')}
      </div>
      <div class="mode-group" role="group" aria-label="Sub-mode options">
        ${subOptionsHtml}
      </div>
    `;

    // Secondary corpus bar (English 200/1000/Lok Sewa OR Nepali Common/Lok Sewa/Passages)
    if (s.mode === 'time' || s.mode === 'words') {
      if (s.language === 'english') {
        const opts = [
          { id: '200', label: 'English 200' },
          { id: '1000', label: 'English 1000' },
          { id: 'loksewa', label: 'Lok Sewa IT / Office' },
          { id: 'passage', label: 'Office passages' }
        ];
        this.dom.subBar.innerHTML = `
          <span>Practice set</span>
          ${opts.map((o) => `<button type="button" class="mode-btn${s.englishVariant === o.id ? ' active' : ''}" data-en-var="${o.id}">${o.label}</button>`).join('')}
        `;
      } else {
        const opts = [
          { id: 'common', label: 'Common Nepali' },
          { id: 'loksewa', label: 'Lok Sewa IT / Admin' },
          { id: 'passages', label: 'Office passages' }
        ];
        this.dom.subBar.innerHTML = `
          <span>Practice set</span>
          ${opts.map((o) => `<button type="button" class="mode-btn${s.nepaliVariant === o.id ? ' active' : ''}" data-ne-var="${o.id}">${o.label}</button>`).join('')}
        `;
      }
    } else if (s.mode === 'mock') {
      this.dom.subBar.textContent = 'Office passages · Key hints off · Start typing to begin';
    } else if (s.mode === 'lessons') {
      const lesson = GUIDED_LESSONS.find((l) => l.id === s.lessonId) || GUIDED_LESSONS[0];
      this.dom.subBar.innerHTML = `<span>${escapeHtml(lesson.nepaliTitle)} • ${escapeHtml(lesson.description)}</span>`;
    } else if (s.mode === 'bridge') {
      this.dom.subBar.innerHTML = `<span>Side-by-side training comparing Preeti (Remington ASCII) vs Nepali Unicode Traditional</span>`;
    } else {
      this.dom.subBar.innerHTML = `<span>Custom passage mode • Paste Nepali Unicode, Preeti ASCII, or English</span>`;
    }

    // Wire mode bar events
    this.dom.modeBar.querySelectorAll('[data-lang]').forEach((b) => {
      b.addEventListener('click', () => {
        this.lastBridgeStateSig = '';
    this.lastPracticeWords = null;
        this.updateSetting({ language: b.dataset.lang }, true);
      });
    });
    this.dom.modeBar.querySelectorAll('[data-mode]').forEach((b) => {
      b.addEventListener('click', () => {
        this.lastBridgeStateSig = '';
    this.lastPracticeWords = null;
        const m = b.dataset.mode;
        if (m === 'custom' && !this.storage.getSettings().customText) {
          this.updateSetting({ mode: 'custom' }, true);
          this.openCustomTextDialog();
          return;
        }
        this.updateSetting({ mode: m }, true);
      });
    });
    this.dom.modeBar.querySelectorAll('[data-time]').forEach((b) => {
      b.addEventListener('click', () => this.updateSetting({ timeLimit: Number(b.dataset.time) }, true));
    });
    this.dom.modeBar.querySelectorAll('[data-words]').forEach((b) => {
      b.addEventListener('click', () => this.updateSetting({ wordCount: Number(b.dataset.words) }, true));
    });
    const lessonSel = this.dom.modeBar.querySelector('#lessonSelect');
    if (lessonSel) {
      lessonSel.addEventListener('change', () => {
        lessonSel.blur();
        this.updateSetting({ lessonId: lessonSel.value }, true);
      });
    }
    const bridgeSel = this.dom.modeBar.querySelector('#bridgeSelect');
    if (bridgeSel) {
      bridgeSel.addEventListener('change', () => {
        bridgeSel.blur();
        this.updateSetting({ bridgeId: bridgeSel.value }, true);
      });
    }
    const editCustom = this.dom.modeBar.querySelector('#editCustomBtn');
    if (editCustom) {
      editCustom.addEventListener('click', () => this.openCustomTextDialog());
    }

    this.dom.subBar.querySelectorAll('[data-en-var]').forEach((b) => {
      b.addEventListener('click', () => this.updateSetting({ englishVariant: b.dataset.enVar }, true));
    });
    this.dom.subBar.querySelectorAll('[data-ne-var]').forEach((b) => {
      b.addEventListener('click', () => this.updateSetting({ nepaliVariant: b.dataset.neVar }, true));
    });
  }

  startNewSession(opts = {}) {
    this.stopTimer();
    this.exitZenMode();
    this.altNumpadBuffer = '';
    this.lastRecordedSecond = 0;

    const s = this.storage.getSettings();
    const sessionConfig = {
      ...s,
      ...opts
    };
    if (opts.practiceWords || opts.exactMeta?.isPracticeMissed) {
      sessionConfig.mode = 'drill';
    }

    if (!opts.practiceWords && !opts.exactWords) {
      this.lastBridgeStateSig = '';
    this.lastPracticeWords = null;
    }

    this.session = new TypingSession(sessionConfig);

    this.dom.resultsView.classList.add('hidden');
    this.dom.typingSection.classList.remove('hidden');
    this.keyboard.setVisible(Boolean(s.showKeyboard));

    this.lastBridgeStateSig = '';
    this.refreshCanvasAndKeyboard(true, true);
    this.focusTypingStage();
  }

  refreshCanvasAndKeyboard(rebuildLayout = false, fullRender = true, touchedWords = null) {
    if (!this.session) return;
    const s = this.storage.getSettings();
    const usePreetiTtf = this.shouldUsePreetiTtf();

    this.canvas.applyPreferences({
      fontSize: s.fontSize,
      caretStyle: s.caretStyle,
      activeLanguage: this.session.activeLanguage,
      usePreetiTtf
    });

    if (rebuildLayout) {
      this.keyboard.renderLayout(this.session.activeLanguage, s.swapTradHalant);
    }

    const mock = this.session.config.mode === 'mock';
    const renderOpts = {
      caretStyle: s.caretStyle,
      usePreetiTtf,
      showPreetiHint: !mock && s.showPreetiHint,
      showLivePreview: s.showLivePreview
    };

    if (fullRender) {
      this.canvas.renderWords(this.session, renderOpts);
      this.canvas.updateLiveHud(this.session);
    } else {
      this.canvas.syncWordChanges(this.session, touchedWords || [this.session.currentWordIndex], renderOpts);
      this.canvas.updateCounterOnly(this.session);
    }

    this.renderBridgePanel();
    this.keyboard.highlightTarget(mock ? null : this.session.getNextKeyboardTarget());
  }

  renderBridgePanel() {
    const s = this.storage.getSettings();
    if (this.session.config.mode !== 'bridge') {
      if (this.lastBridgeStateSig !== 'hidden') {
        this.dom.bridgePanel.classList.add('hidden');
        this.lastBridgeStateSig = 'hidden';
      }
      return;
    }
    const word = this.session.getCurrentWord();
    const uni = word ? word.displayUnicode : '';
    const activeLayout = this.session.activeLanguage;
    const sig = `${this.session.config.bridgeId}|${this.session.currentWordIndex}|${activeLayout}|${this.bridgeCycleAlternating}|${s.swapTradHalant}`;
    if (this.lastBridgeStateSig === sig) return;
    this.lastBridgeStateSig = sig;

    this.dom.bridgePanel.classList.remove('hidden');
    const drill = this.session.meta?.drill || BRIDGE_DRILLS[0];
    const preetiKeys = uni ? unicodeToPreeti(uni) : '';
    const tradKeys = uni ? unicodeToTradKeys(uni, s.swapTradHalant) : '';

    this.dom.bridgePanel.innerHTML = `
      <div class="bridge-top">
        <div>
          <div class="bridge-rule-title">${escapeHtml(drill.ruleTitle)}</div>
          <div class="bridge-rule-detail">${escapeHtml(drill.ruleDetail)}</div>
        </div>
        <div class="mode-group">
          <button type="button" class="mode-btn${!this.bridgeCycleAlternating && activeLayout === 'preeti' ? ' active' : ''}" data-bridge-side="preeti">Practice Preeti</button>
          <button type="button" class="mode-btn${!this.bridgeCycleAlternating && activeLayout === 'unicodeTrad' ? ' active' : ''}" data-bridge-side="unicodeTrad">Practice Unicode Trad</button>
          <button type="button" class="mode-btn${this.bridgeCycleAlternating ? ' active' : ''}" data-bridge-side="alternate">Alternating Pair</button>
        </div>
      </div>
      <div class="bridge-cards">
        <div class="bridge-card${activeLayout === 'preeti' ? ' active-side' : ''}">
          <div>
            <div class="bridge-card-label">Preeti ASCII Keystrokes (${escapeHtml(uni)})</div>
            <div class="bridge-card-keys">${escapeHtml(preetiKeys)}</div>
          </div>
          <span class="kbd-chip">${activeLayout === 'preeti' ? 'TYPING NOW' : 'Compare'}</span>
        </div>
        <div class="bridge-card${activeLayout === 'unicodeTrad' ? ' active-side' : ''}">
          <div>
            <div class="bridge-card-label">Unicode Traditional Keystrokes (${escapeHtml(uni)})</div>
            <div class="bridge-card-keys">${escapeHtml(tradKeys)}</div>
          </div>
          <span class="kbd-chip">${activeLayout === 'unicodeTrad' ? 'TYPING NOW' : 'Compare'}</span>
        </div>
      </div>
    `;

    this.dom.bridgePanel.querySelectorAll('[data-bridge-side]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const side = btn.dataset.bridgeSide;
        if (side === 'alternate') {
          this.bridgeCycleAlternating = true;
          this.updateSetting({ bridgeLayout: 'preeti' }, true);
        } else {
          this.bridgeCycleAlternating = false;
          this.updateSetting({ bridgeLayout: side }, true);
        }
      });
    });
  }

  startTimerIfNeeded() {
    if (this.timerHandle || !this.session || this.session.status !== 'running') return;
    this.timerHandle = setInterval(() => {
      if (!this.session || this.session.status !== 'running') {
        this.stopTimer();
        return;
      }
      const now = Date.now();
      if (this.session.finishIfExpired(now)) {
        this.completeSession();
        return;
      }
      const elapsedSec = Math.floor(this.session.getElapsedMs(now) / 1000);
      if (elapsedSec > this.lastRecordedSecond) {
        this.lastRecordedSecond = elapsedSec;
        this.session.recordSecondSample(elapsedSec, now);
      }

      this.canvas.updateLiveHud(this.session);
    }, 200);
  }

  stopTimer() {
    if (this.timerHandle) {
      clearInterval(this.timerHandle);
      this.timerHandle = null;
    }
  }

  enterZenMode() {
    const s = this.storage.getSettings();
    if (!s.autoZen) return;
    this.dom.shell.classList.add('zen-active');
    clearTimeout(this.zenIdleTimer);
    this.zenIdleTimer = setTimeout(() => {
      this.exitZenMode();
    }, 3500);
  }

  exitZenMode() {
    clearTimeout(this.zenIdleTimer);
    this.dom.shell.classList.remove('zen-active');
  }

  completeSession() {
    this.stopTimer();
    this.exitZenMode();
    const s = this.storage.getSettings();
    const metrics = this.session.computeMetrics();

    const subKey =
      this.session.isTimed ? String(this.session.config.timeLimit)
      : this.session.config.mode === 'words' ? String(this.session.config.wordCount)
      : this.session.config.mode === 'lessons' ? this.session.config.lessonId
      : this.session.config.mode === 'bridge' ? this.session.config.bridgeId
      : 'custom';

    const pbInfo = this.storage.recordRun({
      language: this.session.activeLanguage,
      mode: this.session.config.mode,
      subKey,
      metrics,
      keyEvents: this.session.keyEvents
    });

    this.dom.typingSection.classList.add('hidden');
    this.keyboard.setVisible(false);
    this.dom.resultsView.classList.remove('hidden');

    renderResultsView(
      this.dom.resultsView,
      {
        metrics,
        language: this.session.activeLanguage,
        mode: this.session.config.mode,
        subLabel: this.session.meta?.title || subKey,
        timeline: this.session.timeline,
        pbInfo
      },
      {
        onNext: () => {
          if (this.session.config.mode === 'bridge' && this.bridgeCycleAlternating && this.session.activeLanguage === 'preeti') {
            this.updateSetting({ bridgeLayout: 'unicodeTrad' }, true);
          } else {
            this.startNewSession();
          }
        },
        onRepeat: () => {
          this.startNewSession({
            exactWords: this.session.sourceWords,
            exactMeta: this.session.meta
          });
        },
        onPracticeMissed: (missedWords) => {
          this.lastPracticeWords = missedWords;
          this.startNewSession({ practiceWords: missedWords });
        },
        onOpenAnalytics: () => this.openAnalyticsDialog()
      }
    );
  }

  openCommandPalette() {
    this.exitZenMode();
    const s = this.storage.getSettings();
    const commands = [
      ...LANGUAGES.map((l) => ({
        group: 'Layout',
        label: `Switch Layout → ${l.label}`,
        keywords: `${l.id} nepali english preeti unicode`,
        active: s.language === l.id,
        run: () => this.updateSetting({ language: l.id }, true)
      })),
      {
        group: 'Time', label: 'Lok Sewa mock test · 5 min', keywords: 'exam mock',
        active: s.mode === 'mock', run: () => this.updateSetting({ mode: 'mock' }, true)
      },
      ...TIME_OPTIONS.map((t) => ({
        group: 'Time',
        label: `Time Test → ${t.label}`,
        keywords: `time duration ${t.value}`,
        active: s.mode === 'time' && s.timeLimit === t.value,
        run: () => this.updateSetting({ mode: 'time', timeLimit: t.value }, true)
      })),
      ...WORD_COUNT_OPTIONS.map((w) => ({
        group: 'Words',
        label: `Word Count → ${w} words`,
        keywords: `words ${w}`,
        active: s.mode === 'words' && s.wordCount === w,
        run: () => this.updateSetting({ mode: 'words', wordCount: w }, true)
      })),
      ...GUIDED_LESSONS.map((l) => ({
        group: 'Lesson',
        label: `Guided Lesson ${l.order}: ${l.title} (${l.badge})`,
        keywords: `lesson ${l.nepaliTitle} ${l.description}`,
        active: s.mode === 'lessons' && s.lessonId === l.id,
        run: () => this.updateSetting({ mode: 'lessons', lessonId: l.id }, true)
      })),
      ...BRIDGE_DRILLS.map((b) => ({
        group: 'Bridge',
        label: `Bridge Drill → ${b.title}`,
        keywords: `bridge preeti unicode compare`,
        active: s.mode === 'bridge' && s.bridgeId === b.id,
        run: () => this.updateSetting({ mode: 'bridge', bridgeId: b.id }, true)
      })),
      ...THEMES.map((t) => ({
        group: 'Theme',
        label: `Theme → ${t.label}`,
        keywords: `theme color dark light ${t.id}`,
        active: s.theme === t.id,
        run: () => this.updateSetting({ theme: t.id })
      })),
      ...['line', 'block', 'underline'].map((c) => ({
        group: 'Caret',
        label: `Caret Style → ${c}`,
        keywords: `cursor caret ${c}`,
        active: s.caretStyle === c,
        run: () => this.updateSetting({ caretStyle: c })
      })),
      ...['sm', 'md', 'lg', 'xl'].map((fs) => ({
        group: 'Font Size',
        label: `Font Size → ${fs.toUpperCase()}`,
        keywords: `font size scale ${fs}`,
        active: s.fontSize === fs,
        run: () => this.updateSetting({ fontSize: fs })
      })),
      ...['thock', 'click', 'typewriter', 'off'].map((sp) => ({
        group: 'Sound',
        label: `Sound Profile → ${sp}`,
        keywords: `audio mechanical sound ${sp}`,
        active: s.soundProfile === sp,
        run: () => {
          this.updateSetting({ soundProfile: sp });
          if (sp !== 'off') soundEngine.playKey('char');
        }
      })),
      {
        group: 'Toggle',
        label: `${s.showKeyboard ? 'Hide' : 'Show'} Finger-Color On-Screen Keyboard`,
        keywords: 'keyboard osk finger toggle',
        run: () => this.updateSetting({ showKeyboard: !s.showKeyboard })
      },
      {
        group: 'Toggle',
        label: `${s.autoZen ? 'Disable' : 'Enable'} Auto-Zen Focus Mode`,
        keywords: 'zen focus fade toggle',
        run: () => this.updateSetting({ autoZen: !s.autoZen })
      },
      {
        group: 'Toggle',
        label: `${s.showPreetiHint ? 'Hide' : 'Show'} Keystroke Hints`,
        keywords: 'hints preeti keys',
        run: () => this.updateSetting({ showPreetiHint: !s.showPreetiHint })
      },
      {
        group: 'Action',
        label: 'Restart Test (Tab)',
        keywords: 'restart reset new',
        run: () => this.startNewSession()
      },
      {
        group: 'Action',
        label: 'Repeat Exact Passage (Shift+Tab)',
        keywords: 'repeat exact same',
        run: () => this.startNewSession({ exactWords: this.session.sourceWords, exactMeta: this.session.meta })
      },
      {
        group: 'Action',
        label: 'Custom Text Mode (Paste Passage)',
        keywords: 'custom text paste',
        run: () => this.openCustomTextDialog()
      },
      {
        group: 'Tools',
        label: 'Open Verified Keymap Table',
        keywords: 'keymap reference chart alt code',
        run: () => this.modal.openKeymapModal(this.session.activeLanguage, s.swapTradHalant)
      },
      {
        group: 'Tools',
        label: 'Open Weak-Key Heatmap & Analytics',
        keywords: 'weak keys analytics heatmap bigrams history',
        run: () => this.openAnalyticsDialog()
      },
      {
        group: 'Tools',
        label: 'Open Settings & JSON Backup',
        keywords: 'settings backup export import preeti ttf',
        run: () => this.openSettingsDialog()
      }
    ];

    this.palette.open(commands, () => this.focusTypingStage());
  }

  openCustomTextDialog() {
    const s = this.storage.getSettings();
    this.modal.openCustomTextModal(s.customText, s.language, (text) => {
      this.updateSetting({ mode: 'custom', customText: text }, true);
    });
  }

  openAnalyticsDialog() {
    this.modal.openAnalyticsModal(this.storage, this.session.activeLanguage, (lang, weakChars) => {
      const pool = lang === 'english'
        ? [...ENGLISH_EXTENDED, ...ENGLISH_LOKSEWA_IT]
        : [...NEPALI_COMMON_WORDS, ...NEPALI_LOKSEWA_TERMS];
      const matching = pool.filter((w) => weakChars.some((c) => w.includes(c)));
      const drillWords = matching.length >= 6 ? matching : pool.slice(0, 30);
      this.updateSetting({ language: lang }, false);
      this.startNewSession({ practiceWords: drillWords });
      this.showToast(`Drilling ${weakChars.join(', ')} (${drillWords.length} matching words)`);
    });
  }

  openSettingsDialog() {
    this.modal.openSettingsModal(this.storage, this.preetiFontLoaded, {
      onUpdateSetting: (patch) => {
        const needsRebuild = 'swapTradHalant' in patch;
        this.updateSetting(patch, false);
        if (needsRebuild) this.refreshCanvasAndKeyboard(true);
      },
      onUploadPreetiFont: (dataUrl) => {
        this.storage.updateSettings({ customPreetiFontDataUrl: dataUrl, preetiRenderMode: 'ttf' });
        this.detectPreetiFont();
        this.showToast('Local Preeti font loaded & saved offline');
      },
      onExportJson: () => {
        const json = this.storage.exportBackup();
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `typesala-backup-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        this.showToast('Backup JSON exported');
      },
      onImportJson: (jsonText) => {
        const res = this.storage.importBackup(jsonText);
        if (res.ok) {
          this.applyThemeAndSettings();
          this.detectPreetiFont();
          this.startNewSession();
          this.showToast('Backup imported successfully');
        } else {
          this.showToast(res.error || 'Import failed');
        }
      },
      onResetData: () => {
        this.storage.resetAll();
        this.applyThemeAndSettings();
        this.startNewSession();
        this.showToast('All local progress cleared');
      }
    });
  }

  showToast(msg) {
    this.dom.toast.textContent = msg;
    this.dom.toast.classList.add('visible');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.dom.toast.classList.remove('visible');
    }, 2600);
  }

  focusTypingStage() {
    if (this.dom.typingBox) {
      this.dom.typingBox.focus({ preventScroll: true });
    }
  }

  bindEvents() {
    // Pre-warm audio context on first interaction so first keystroke never stalls
    document.addEventListener('pointerdown', () => soundEngine.warmUp(), { once: true, passive: true });

    // Global shortcuts & typing capture
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (this.modal.isOpen) this.modal.close();
        if (this.palette.isOpen) this.palette.close();
        else this.openCommandPalette();
        return;
      }

      if (this.palette.isOpen) return;

      if (this.modal.isOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          this.modal.close();
        }
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        this.openCommandPalette();
        return;
      }

      // Quick restart (Tab / Tab+Enter) & Repeat exact passage (Shift+Tab)
      if (e.key === 'Tab') {
        e.preventDefault();
        this.lastTabTime = Date.now();
        if (e.shiftKey) {
          this.startNewSession({
            exactWords: this.session.sourceWords,
            exactMeta: this.session.meta
          });
          this.showToast('Repeating exact passage');
        } else {
          this.startNewSession(
            this.lastPracticeWords ? { practiceWords: this.lastPracticeWords } : {}
          );
        }
        return;
      }

      if (e.key === 'Enter' && Date.now() - this.lastTabTime < 900) {
        e.preventDefault();
        this.lastTabTime = 0;
        return;
      }

      // Ignore keystrokes when results screen is shown or focus is inside a form control
      if (!this.session || this.session.status === 'finished') return;
      const tag = document.activeElement?.tagName;
      if (tag === 'TEXTAREA' || tag === 'SELECT' || (tag === 'INPUT' && document.activeElement !== this.dom.hiddenInput)) {
        return;
      }

      // A throttled interval may not have fired yet when the tab regains focus.
      if (this.session.finishIfExpired()) {
        e.preventDefault();
        this.completeSession();
        return;
      }

      // Ignore pure modifier keys
      if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'NumLock'].includes(e.key)) {
        return;
      }

      if (e.key === 'Backspace') {
        e.preventDefault();
        const prevIdx = this.session.currentWordIndex;
        const changed = e.ctrlKey ? this.session.deleteWord() : this.session.backspace();
        if (changed) {
          soundEngine.playKey('backspace');
          this.enterZenMode();
          this.refreshCanvasAndKeyboard(false, false, [prevIdx, this.session.currentWordIndex]);
        }
        return;
      }

      if (e.key === ' ') {
        e.preventDefault();
        const prevIdx = this.session.currentWordIndex;
        const res = this.session.commitSpace(Date.now());
        if (res.advanced) {
          soundEngine.playKey('space');
          this.enterZenMode();
          if (res.finished) {
            this.completeSession();
          } else {
            this.refreshCanvasAndKeyboard(false, false, [prevIdx, this.session.currentWordIndex]);
            this.canvas.updateLiveHud(this.session);
          }
        }
        return;
      }

      // Character input per active mode
      let charToFeed = null;
      let rawKey = e.key;

      if (this.session.activeLanguage === 'preeti') {
        if (e.ctrlKey || e.metaKey) return;
        e.preventDefault();
        const mapped = mapPreetiKeyEvent(e, this.altNumpadBuffer);
        this.altNumpadBuffer = mapped.altNumpadBuffer;
        if (!mapped.char) return;
        charToFeed = mapped.char;
      } else {
        if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
        e.preventDefault();
        charToFeed = e.key;
      }

      const result = this.session.inputChar(charToFeed, Date.now(), rawKey);
      if (result.changed) {
        if (result.isHit) soundEngine.playKey('char');
        else soundEngine.playError();

        this.startTimerIfNeeded();
        this.enterZenMode();

        if (result.finished) {
          this.completeSession();
        } else {
          this.refreshCanvasAndKeyboard(false, false, [this.session.currentWordIndex]);
        }
      }
    });

    // Restore chrome smoothly on mouse movement
    document.addEventListener('mousemove', (e) => {
      const dx = Math.abs(e.clientX - this.lastMousePos.x);
      const dy = Math.abs(e.clientY - this.lastMousePos.y);
      this.lastMousePos = { x: e.clientX, y: e.clientY };
      if (dx + dy > 6 && this.dom.shell.classList.contains('zen-active')) {
        this.exitZenMode();
      }
    });

    this.dom.typingBox.addEventListener('click', () => {
      this.exitZenMode();
      this.focusTypingStage();
    });

    this.dom.restartBtn.addEventListener('click', () => this.startNewSession());
    this.dom.repeatBtn.addEventListener('click', () => {
      this.startNewSession({
        exactWords: this.session.sourceWords,
        exactMeta: this.session.meta
      });
    });

    this.dom.toggleKbdBtn.addEventListener('click', () => {
      const s = this.storage.getSettings();
      this.updateSetting({ showKeyboard: !s.showKeyboard });
      this.focusTypingStage();
    });

    this.dom.keymapBtn.addEventListener('click', () => {
      this.modal.openKeymapModal(this.session.activeLanguage, this.storage.getSettings().swapTradHalant);
    });
    this.dom.analyticsBtn.addEventListener('click', () => this.openAnalyticsDialog());
    this.dom.settingsBtn.addEventListener('click', () => this.openSettingsDialog());
    this.dom.paletteBtn.addEventListener('click', () => this.openCommandPalette());
    this.dom.modalCloseBtn.addEventListener('click', () => this.modal.close());

    window.addEventListener('resize', () => {
      if (this.session && this.session.status !== 'finished') {
        this.canvas.updateScrollAndCaret(this.session, {
          caretStyle: this.storage.getSettings().caretStyle
        });
      }
    });
  }
}

function boot() {
  window.__typesalaApp = new TypesalaApp();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
