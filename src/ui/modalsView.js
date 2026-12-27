// Modals and Dashboards: Post-Test Results, Weak-Key Heatmap & Analytics,
// Verified Keymap Reference Table, Custom Text Editor, and Settings/JSON Backup.

import { QWERTY_ROWS } from '../keymaps/english.js';
import { PREETI_SINGLE_KEY_MAP, PREETI_ALT_CHAR_TO_KEY, preetiToUnicode } from '../keymaps/preeti.js';
import { TRAD_KEY_MAP } from '../keymaps/unicodeTrad.js';
import { SOUND_PROFILES } from '../engine/audioFx.js';
import { renderTimelineChart } from './chartView.js';
import { escapeHtml } from './canvasView.js';

export const THEMES = [
  { id: 'serika-dark', label: 'Serika Dark' },
  { id: 'midnight-neon', label: 'Midnight Neon' },
  { id: 'nord-slate', label: 'Nord Slate' },
  { id: 'clean-paper-light', label: 'Clean Paper Light' }
];

export const LANGUAGES = [
  { id: 'preeti', label: 'Preeti (Remington)' },
  { id: 'unicodeTrad', label: 'Unicode (Traditional)' },
  { id: 'unicodeRoman', label: 'Unicode (Romanized)' },
  { id: 'english', label: 'English' }
];

export function renderResultsView(containerEl, resultData, handlers) {
  const { metrics, language, mode, subLabel, timeline, pbInfo } = resultData;
  const { benchmark, chars, missedWords } = metrics;
  const langLabel = LANGUAGES.find((l) => l.id === language)?.label || language;

  containerEl.innerHTML = `
    <div class="results-top-grid">
      <div class="results-hero-col">
        <div>
          <div class="hero-stat-label">net wpm</div>
          <div class="hero-stat-value">${metrics.netWpm}</div>
        </div>
        <div>
          <div class="hero-stat-label">accuracy</div>
          <div class="hero-stat-value acc">${metrics.accuracy}%</div>
        </div>
        ${pbInfo.isNewPb ? `<div class="pb-pill">★ New Personal Best</div>` : (pbInfo.pb ? `<div class="metric-sub">Best: ${pbInfo.pb.netWpm} WPM (${pbInfo.pb.accuracy}%)</div>` : '')}
      </div>

      <div class="chart-card">
        <div class="chart-header">
          <span>${escapeHtml(langLabel)} • ${escapeHtml(subLabel)}</span>
          <div class="chart-legend">
            <span><span style="color:var(--main-color)">━━</span> Net WPM</span>
            <span><span style="color:var(--sub-alt-color)">┄┄</span> Raw WPM</span>
            <span><span style="color:var(--error-color)">×</span> Errors</span>
          </div>
        </div>
        <div class="chart-svg-wrap">
          <div id="chartContainer" style="width:100%;height:100%;"></div>
          <div id="chartTooltip" class="chart-tooltip"></div>
        </div>
      </div>
    </div>

    <div class="results-metrics-row">
      <div class="metric-card">
        <span class="metric-label">raw wpm</span>
        <span class="metric-val">${metrics.rawWpm}</span>
        <span class="metric-sub">gross typing rate</span>
      </div>
      <div class="metric-card">
        <span class="metric-label">consistency</span>
        <span class="metric-val">${metrics.consistency}%</span>
        <span class="metric-sub">${metrics.elapsedSeconds}s elapsed</span>
      </div>
      <div class="metric-card">
        <span class="metric-label">characters</span>
        <span class="metric-val" style="font-size:17px;">${chars.correct}/${chars.incorrect}/${chars.extra}/${chars.missed}</span>
        <span class="metric-sub">correct / err / extra / miss</span>
      </div>
      <div class="metric-card">
        <span class="metric-label">mode</span>
        <span class="metric-val" style="font-size:17px;">${escapeHtml(mode)}</span>
        <span class="metric-sub">${escapeHtml(subLabel)}</span>
      </div>
      <div class="metric-card benchmark-card tier-${benchmark.tier}">
        <span class="metric-label">lok sewa benchmark</span>
        <span class="metric-val" style="font-size:15px;color:${benchmark.passed ? 'var(--success-color)' : 'var(--warn-color)'};">
          ${benchmark.passed ? '✓ ' : ''}${escapeHtml(benchmark.label)}
        </span>
        <span class="metric-sub">${escapeHtml(benchmark.targetSummary)}</span>
      </div>
    </div>

    <div class="results-actions">
      <button type="button" class="btn-primary" id="resNextBtn">Next Test <span class="kbd-chip">Tab</span></button>
      <button type="button" class="btn-secondary" id="resRepeatBtn">Repeat Passage <span class="kbd-chip">Shift+Tab</span></button>
      ${missedWords.length > 0
        ? `<button type="button" class="btn-secondary" id="resPracticeMissedBtn" style="border-color:var(--main-color);color:var(--main-color);">Practice Missed Words (${missedWords.length})</button>`
        : `<button type="button" class="btn-secondary" disabled style="opacity:0.5;cursor:default;">Zero Missed Words</button>`}
      <button type="button" class="btn-secondary" id="resAnalyticsBtn">Weak Keys &amp; Heatmap</button>
    </div>
  `;

  renderTimelineChart(
    containerEl.querySelector('#chartContainer'),
    containerEl.querySelector('#chartTooltip'),
    timeline
  );

  containerEl.querySelector('#resNextBtn').addEventListener('click', handlers.onNext);
  containerEl.querySelector('#resRepeatBtn').addEventListener('click', handlers.onRepeat);
  const missedBtn = containerEl.querySelector('#resPracticeMissedBtn');
  if (missedBtn) missedBtn.addEventListener('click', () => handlers.onPracticeMissed(missedWords));
  containerEl.querySelector('#resAnalyticsBtn').addEventListener('click', handlers.onOpenAnalytics);
}

export class ModalManager {
  constructor(backdropEl, titleEl, bodyEl, onDefaultClose = null) {
    this.backdropEl = backdropEl;
    this.titleEl = titleEl;
    this.bodyEl = bodyEl;
    this.isOpen = false;
    this.onClose = null;
    this.onDefaultClose = onDefaultClose;

    this.backdropEl.addEventListener('click', (e) => {
      if (e.target === this.backdropEl) this.close();
    });
  }

  open(title, htmlOrFn, onClose = null) {
    this.titleEl.textContent = title;
    this.onClose = onClose;
    this.isOpen = true;
    if (typeof htmlOrFn === 'string') {
      this.bodyEl.innerHTML = htmlOrFn;
    } else {
      this.bodyEl.innerHTML = '';
      htmlOrFn(this.bodyEl);
    }
    this.backdropEl.classList.add('open');
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.backdropEl.classList.remove('open');
    if (this.onClose) this.onClose();
    if (this.onDefaultClose) this.onDefaultClose();
  }

  openKeymapModal(activeLanguage, swapTradHalant = false) {
    this.open('Verified Keymap & Alt-Glyph Reference', (root) => {
      let currentTab = activeLanguage === 'english' ? 'preeti' : activeLanguage;
      const render = () => {
        const tabs = [
          { id: 'preeti', label: 'Preeti (Remington)' },
          { id: 'unicodeTrad', label: 'Unicode Traditional (MPP)' },
          { id: 'unicodeRoman', label: 'Unicode Romanized (Phonetic)' }
        ];
        let bodyHtml = `
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between;">
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${tabs.map((t) => `<button type="button" class="mode-btn${currentTab === t.id ? ' active' : ''}" data-km-tab="${t.id}">${t.label}</button>`).join('')}
            </div>
            <input type="text" id="kmSearch" class="select-pill" placeholder="Filter by key or Nepali glyph..." style="min-width:220px;" />
          </div>
          <div id="kmTableWrap"></div>
        `;
        root.innerHTML = bodyHtml;
        const wrap = root.querySelector('#kmTableWrap');
        const search = root.querySelector('#kmSearch');

        const drawTable = (filter = '') => {
          const f = filter.trim().toLowerCase();
          if (currentTab === 'unicodeRoman') {
            const romanRows = [
              ['Vowels', 'a → अ, aa/A → आ, i → इ, ii/ee/I → ई, u → उ, uu/oo/U → ऊ, R/Ri → ऋ, e → ए, ai/E → ऐ, o → ओ, au/O → औ'],
              ['Velars', 'k → क, kh → ख, g → ग, gh → घ, ng / < → ङ'],
              ['Palatals', 'c / ch → च, chh / C → छ, j → ज, jh → झ, yn → ञ'],
              ['Retroflex', 'T → ट, Th → ठ, D → ड, Dh → ढ, N → ण'],
              ['Dentals', 't → त, th → थ, d → द, dh → ध, n → न'],
              ['Labials', 'p → प, ph / f → फ, b → ब, bh / B → भ, m → म'],
              ['Sonorants & Sibilants', 'y → य, r → र, l → ल, v / w → व, sh → श, S / Sh / shh → ष, s → स, h → ह'],
              ['Conjuncts & Signs', 'ksh → क्ष, tr → त्र, gyn / Gy / jny → ज्ञ, shr → श्र, / → ् (Halant), M → ं, * → ँ, H → ः, . → ।, .. → ॥, ~ → ॐ']
            ].filter(([cat, desc]) => !f || cat.toLowerCase().includes(f) || desc.toLowerCase().includes(f));

            wrap.innerHTML = `
              <table class="keymap-table">
                <thead><tr><th>Group</th><th>Phonetic Mapping</th></tr></thead>
                <tbody>
                  ${romanRows.map(([c, d]) => `<tr><td><strong>${escapeHtml(c)}</strong></td><td class="dev-glyph" style="font-size:14.5px;font-weight:500;">${escapeHtml(d)}</td></tr>`).join('')}
                </tbody>
              </table>
            `;
            return;
          }

          const rows = [];
          for (const row of QWERTY_ROWS) {
            for (const key of row) {
              if (key.special) continue;
              const nChar = key.normal;
              const sChar = key.shift;
              const map = currentTab === 'preeti' ? PREETI_SINGLE_KEY_MAP : TRAD_KEY_MAP;
              let nOut = map[nChar] ?? nChar;
              let sOut = map[sChar] ?? sChar;
              if (currentTab === 'unicodeTrad' && swapTradHalant) {
                if (nChar === '/') nOut = TRAD_KEY_MAP['\\'];
                if (nChar === '\\') nOut = TRAD_KEY_MAP['/'];
              }
              const rowStr = `${nChar} ${sChar} ${nOut} ${sOut}`.toLowerCase();
              if (!f || rowStr.includes(f)) {
                rows.push({ nChar, sChar, nOut, sOut });
              }
            }
          }

          const altRows = currentTab === 'preeti'
            ? Object.entries(PREETI_ALT_CHAR_TO_KEY).map(([ch, info]) => ({
                combo: `Alt+${info.key} (Win: Alt+${info.numpad})`,
                glyph: PREETI_SINGLE_KEY_MAP[ch] || '',
                desc: info.desc
              }))
            : [];

          wrap.innerHTML = `
            <p class="setting-desc" style="margin:4px 0 10px;">
              ${currentTab === 'preeti'
                ? 'Preeti rule: Type <code>l</code> (ि) BEFORE the consonant, <code>{</code> (र्) AFTER, <code>cf</code>=आ, <code>pm</code>=ऊ, <code>km</code>=फ, <code>qm</code>=क्र, <code>em</code>=झ, <code>f]</code>=ो, <code>f}</code>=ौ.'
                : 'Unicode Traditional rule: Type consonant FIRST then <code>l</code> (ि), join half-letters/conjuncts with <code>\\</code> (्), and type <code>[</code> (र्) BEFORE the target consonant.'}
            </p>
            <table class="keymap-table">
              <thead><tr><th>US Key</th><th>Normal</th><th>Shift + Key</th><th>Shift Output</th></tr></thead>
              <tbody>
                ${rows.map((r) => `
                  <tr>
                    <td><span class="mono-badge">${escapeHtml(r.nChar)}</span></td>
                    <td class="dev-glyph">${escapeHtml(r.nOut)}</td>
                    <td><span class="mono-badge">${escapeHtml(r.sChar)}</span></td>
                    <td class="dev-glyph">${escapeHtml(r.sOut)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            ${altRows.length ? `
              <h4 style="margin:14px 0 6px;font-size:13px;color:var(--main-color);">Preeti Special Alt-Code Glyphs (Linux &amp; Windows)</h4>
              <table class="keymap-table">
                <thead><tr><th>Shortcut</th><th>Glyph</th><th>Description</th></tr></thead>
                <tbody>
                  ${altRows.map((a) => `<tr><td><span class="mono-badge">${escapeHtml(a.combo)}</span></td><td class="dev-glyph">${escapeHtml(a.glyph)}</td><td>${escapeHtml(a.desc)}</td></tr>`).join('')}
                </tbody>
              </table>
            ` : ''}
          `;
        };

        drawTable();
        search.addEventListener('input', () => drawTable(search.value));
        root.querySelectorAll('[data-km-tab]').forEach((btn) => {
          btn.addEventListener('click', () => {
            currentTab = btn.dataset.kmTab;
            render();
          });
        });
      };
      render();
    });
  }

  openAnalyticsModal(storage, activeLanguage, onDrillWeakKeys) {
    this.open('Weak-Key Heatmap & Lok Sewa Analytics', (root) => {
      let langTab = activeLanguage;

      const render = () => {
        const report = storage.getWeakKeyReport(langTab);
        const topWeak = report.weakKeys.slice(0, 14);
        const topSlow = report.slowBigrams.slice(0, 12);
        const recent = storage.state.history.filter((h) => h.language === langTab).slice(0, 10);

        // Mini keyboard heatmap for physical US keys where mapped
        const mapForHeat = langTab === 'preeti'
          ? PREETI_SINGLE_KEY_MAP
          : (langTab === 'unicodeTrad' ? TRAD_KEY_MAP : null);

        const heatGridHtml = QWERTY_ROWS.slice(0, 4).map((row) => `
          <div class="kbd-row">
            ${row.map((k) => {
              if (k.special) {
                return `<div class="keycap special" style="--kw:${k.width};height:34px;"><span class="keycap-primary">${k.label}</span></div>`;
              }
              const mappedChar = mapForHeat ? (mapForHeat[k.normal] || k.normal) : k.normal;
              const stat = report.rawKeys[mappedChar] || report.rawKeys[k.normal] || report.rawKeys[k.shift];
              let heatClass = '';
              let subPct = '';
              if (stat && stat.attempts >= 2) {
                const errPct = Math.round((stat.misses / stat.attempts) * 100);
                subPct = `${errPct}%`;
                if (errPct >= 20) heatClass = ' heat-high';
                else if (errPct >= 8) heatClass = ' heat-mid';
                else heatClass = ' heat-low';
              }
              return `
                <div class="keycap${heatClass}" style="--kw:${k.width};height:36px;padding:2px 4px;">
                  <div class="keycap-top"><span class="keycap-qwerty">${escapeHtml(k.normal)}</span><span class="keycap-shift" style="font-size:9px;">${subPct}</span></div>
                  <div class="keycap-primary" style="font-size:12px;">${escapeHtml(mappedChar)}</div>
                </div>
              `;
            }).join('')}
          </div>
        `).join('');

        root.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${LANGUAGES.map((l) => `<button type="button" class="mode-btn${langTab === l.id ? ' active' : ''}" data-an-lang="${l.id}">${l.label}</button>`).join('')}
            </div>
            ${topWeak.length > 0 ? `<button type="button" class="btn-primary" id="drillWeakBtn">Drill Weakest Characters</button>` : ''}
          </div>

          <div style="background:var(--bg-panel);border:1px solid var(--border-subtle);border-radius:var(--radius-md);padding:10px;">
            <div class="setting-label" style="margin-bottom:8px;">Keyboard Accuracy Heatmap <span class="setting-desc">(Green &lt;8% err, Amber 8–19%, Red ≥20%)</span></div>
            <div class="kbd-grid">${heatGridHtml}</div>
          </div>

          <div class="weak-grid">
            <div class="setting-item">
              <div class="setting-label">Most-Missed Characters</div>
              ${topWeak.length ? `
                <table class="keymap-table">
                  <thead><tr><th>Target</th><th>Misses</th><th>Err %</th><th>Avg</th><th>Confused With</th></tr></thead>
                  <tbody>
                    ${topWeak.map((w) => `
                      <tr>
                        <td class="dev-glyph">${escapeHtml(w.key)}</td>
                        <td>${w.misses}/${w.attempts}</td>
                        <td style="color:${w.errorRate >= 15 ? 'var(--error-color)' : 'var(--text-color)'};">${w.errorRate}%</td>
                        <td>${w.avgMs}ms</td>
                        <td>${w.topConfusion ? `<span class="mono-badge">${escapeHtml(w.topConfusion)}</span>` : '—'}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              ` : `<p class="setting-desc">Complete at least one test in this layout to populate character analytics.</p>`}
            </div>

            <div class="setting-item">
              <div class="setting-label">Slowest Bigrams / Transitions</div>
              ${topSlow.length ? `
                <table class="keymap-table">
                  <thead><tr><th>Pair</th><th>Avg Delay</th><th>Samples</th><th>Misses</th></tr></thead>
                  <tbody>
                    ${topSlow.map((b) => `
                      <tr>
                        <td class="dev-glyph" style="font-size:15px;">${escapeHtml(b.bigram)}</td>
                        <td><span class="mono-badge">${b.avgMs}ms</span></td>
                        <td>${b.count}</td>
                        <td>${b.misses}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              ` : `<p class="setting-desc">Slowest key-to-key transitions appear once repeated bigrams are recorded.</p>`}
            </div>
          </div>

          <div class="setting-item">
            <div class="setting-label">Recent Runs (${recent.length})</div>
            ${recent.length ? `
              <table class="keymap-table">
                <thead><tr><th>Mode</th><th>Net WPM</th><th>Raw</th><th>Accuracy</th><th>Consistency</th><th>Date</th></tr></thead>
                <tbody>
                  ${recent.map((r) => `
                    <tr>
                      <td>${escapeHtml(r.mode)} (${escapeHtml(r.subKey)})</td>
                      <td><strong style="color:var(--main-color)">${r.netWpm}</strong></td>
                      <td>${r.rawWpm}</td>
                      <td>${r.accuracy}%</td>
                      <td>${r.consistency}%</td>
                      <td>${new Date(r.date).toLocaleDateString()}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            ` : `<p class="setting-desc">No completed runs yet for this language.</p>`}
          </div>
        `;

        root.querySelectorAll('[data-an-lang]').forEach((btn) => {
          btn.addEventListener('click', () => {
            langTab = btn.dataset.anLang;
            render();
          });
        });

        const drillBtn = root.querySelector('#drillWeakBtn');
        if (drillBtn) {
          drillBtn.addEventListener('click', () => {
            const weakChars = topWeak.filter((w) => w.misses > 0).slice(0, 6).map((w) => w.key);
            this.close();
            onDrillWeakKeys(langTab, weakChars.length ? weakChars : topWeak.slice(0, 4).map((w) => w.key));
          });
        }
      };
      render();
    });
  }

  openCustomTextModal(currentText, activeLanguage, onApply) {
    this.open('Custom Practice Text', (root) => {
      root.innerHTML = `
        <p class="setting-desc">
          Paste any Nepali Unicode or English paragraph below. If you pasted legacy Preeti ASCII text (e.g. <code>g]kfn ;/sf/</code>), click <strong>Convert Preeti → Unicode</strong> first so the passage works cleanly across Preeti, Unicode Traditional, and Romanized modes.
        </p>
        <textarea id="customTextArea" class="custom-textarea" placeholder="Paste Nepali or English paragraph here...">${escapeHtml(currentText || '')}</textarea>
        <div style="display:flex;gap:10px;justify-content:space-between;flex-wrap:wrap;">
          <button type="button" class="btn-secondary" id="convertPreetiBtn">Convert Preeti ASCII → Unicode</button>
          <div style="display:flex;gap:10px;">
            <button type="button" class="btn-secondary" id="cancelCustomBtn">Cancel</button>
            <button type="button" class="btn-primary" id="applyCustomBtn">Start Custom Drill</button>
          </div>
        </div>
      `;

      const area = root.querySelector('#customTextArea');
      root.querySelector('#convertPreetiBtn').addEventListener('click', () => {
        area.value = preetiToUnicode(area.value);
      });
      root.querySelector('#cancelCustomBtn').addEventListener('click', () => this.close());
      root.querySelector('#applyCustomBtn').addEventListener('click', () => {
        const text = area.value.trim();
        if (!text) return;
        this.close();
        onApply(text, activeLanguage);
      });
      requestAnimationFrame(() => area.focus());
    });
  }

  openSettingsModal(storage, preetiFontLoaded, handlers) {
    this.open('Settings, Preeti Font & Offline Backup', (root) => {
      const s = storage.getSettings();
      root.innerHTML = `
        <div class="settings-grid">
          <div class="setting-item">
            <div class="setting-label">Theme</div>
            <select id="setTheme" class="select-pill">
              ${THEMES.map((t) => `<option value="${t.id}"${s.theme === t.id ? ' selected' : ''}>${t.label}</option>`).join('')}
            </select>
            <div class="setting-label" style="margin-top:6px;">Caret Style</div>
            <select id="setCaret" class="select-pill">
              <option value="line"${s.caretStyle === 'line' ? ' selected' : ''}>Line</option>
              <option value="block"${s.caretStyle === 'block' ? ' selected' : ''}>Block</option>
              <option value="underline"${s.caretStyle === 'underline' ? ' selected' : ''}>Underline</option>
            </select>
            <div class="setting-label" style="margin-top:6px;">Typing Font Size</div>
            <select id="setFontSize" class="select-pill">
              <option value="sm"${s.fontSize === 'sm' ? ' selected' : ''}>Small</option>
              <option value="md"${s.fontSize === 'md' ? ' selected' : ''}>Medium</option>
              <option value="lg"${s.fontSize === 'lg' ? ' selected' : ''}>Large</option>
              <option value="xl"${s.fontSize === 'xl' ? ' selected' : ''}>Extra Large</option>
            </select>
          </div>

          <div class="setting-item">
            <div class="setting-label">Mechanical Sound FX</div>
            <select id="setSound" class="select-pill">
              ${SOUND_PROFILES.map((p) => `<option value="${p.id}"${s.soundProfile === p.id ? ' selected' : ''}>${p.label}</option>`).join('')}
            </select>
            <div class="setting-label" style="margin-top:6px;">Volume <span id="volPct">${Math.round(s.soundVolume * 100)}%</span></div>
            <input type="range" id="setVolume" min="0" max="1" step="0.05" value="${s.soundVolume}" />
            <label class="setting-label" style="margin-top:6px;cursor:pointer;">
              <span>Auto-Zen Focus Mode</span>
              <input type="checkbox" id="setAutoZen"${s.autoZen ? ' checked' : ''} />
            </label>
          </div>

          <div class="setting-item">
            <div class="setting-label">Nepali Typing Aids</div>
            <label class="setting-label" style="cursor:pointer;">
              <span>On-Screen Keyboard</span>
              <input type="checkbox" id="setShowKbd"${s.showKeyboard ? ' checked' : ''} />
            </label>
            <label class="setting-label" style="cursor:pointer;">
              <span>Keystroke Hint Strip</span>
              <input type="checkbox" id="setPreetiHint"${s.showPreetiHint ? ' checked' : ''} />
            </label>
            <label class="setting-label" style="cursor:pointer;">
              <span>Live Unicode Preview</span>
              <input type="checkbox" id="setLivePreview"${s.showLivePreview ? ' checked' : ''} />
            </label>
            <label class="setting-label" style="cursor:pointer;">
              <span>Trad Unicode: Swap / and \\ Halant</span>
              <input type="checkbox" id="setSwapHalant"${s.swapTradHalant ? ' checked' : ''} />
            </label>
          </div>

          <div class="setting-item">
            <div class="setting-label">Preeti Font (` + '`fonts/PREETI.TTF`' + `)</div>
            <div class="setting-desc">
              Status: <strong style="color:${preetiFontLoaded ? 'var(--success-color)' : 'var(--main-color)'};">
              ${preetiFontLoaded ? 'Local PREETI.TTF active' : 'Using deterministic Devanagari preview'}</strong>
            </div>
            <select id="setPreetiRender" class="select-pill">
              <option value="auto"${s.preetiRenderMode === 'auto' ? ' selected' : ''}>Auto (TTF if loaded, else Devanagari preview)</option>
              <option value="unicode"${s.preetiRenderMode === 'unicode' ? ' selected' : ''}>Always Devanagari Preview</option>
              <option value="ttf"${s.preetiRenderMode === 'ttf' ? ' selected' : ''}>Native PREETI.TTF Glyphs</option>
            </select>
            <label class="btn-secondary" style="margin-top:4px;justify-content:center;font-size:12px;">
              Load Local PREETI.TTF File
              <input type="file" id="preetiFileInput" accept=".ttf,.otf,.TTF,.OTF" hidden />
            </label>
          </div>
        </div>

        <div class="setting-item">
          <div class="setting-label">Offline Backup &amp; Fedora Desktop Integration</div>
          <div class="setting-desc">
            All personal bests, settings, and analytics are stored locally in <code>localStorage</code>. Export a JSON backup anytime or run <code>./launch.sh</code> on Fedora for a borderless desktop window.
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:4px;">
            <button type="button" class="btn-primary" id="exportJsonBtn">Export Backup JSON</button>
            <label class="btn-secondary" style="cursor:pointer;">
              Import Backup JSON
              <input type="file" id="importJsonInput" accept=".json,application/json" hidden />
            </label>
            <button type="button" class="btn-secondary" id="resetDataBtn" style="color:var(--error-color);">Reset All Local Data</button>
          </div>
        </div>
      `;

      const bindChange = (sel, key, transform = (v) => v) => {
        const el = root.querySelector(sel);
        el.addEventListener('change', () => {
          const val = el.type === 'checkbox' ? el.checked : transform(el.value);
          handlers.onUpdateSetting({ [key]: val });
        });
      };

      bindChange('#setTheme', 'theme');
      bindChange('#setCaret', 'caretStyle');
      bindChange('#setFontSize', 'fontSize');
      bindChange('#setSound', 'soundProfile');
      bindChange('#setAutoZen', 'autoZen');
      bindChange('#setShowKbd', 'showKeyboard');
      bindChange('#setPreetiHint', 'showPreetiHint');
      bindChange('#setLivePreview', 'showLivePreview');
      bindChange('#setSwapHalant', 'swapTradHalant');
      bindChange('#setPreetiRender', 'preetiRenderMode');

      const vol = root.querySelector('#setVolume');
      vol.addEventListener('input', () => {
        root.querySelector('#volPct').textContent = `${Math.round(Number(vol.value) * 100)}%`;
        handlers.onUpdateSetting({ soundVolume: Number(vol.value) });
      });

      root.querySelector('#preetiFileInput').addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            handlers.onUploadPreetiFont(reader.result);
          }
        };
        reader.readAsDataURL(file);
      });

      root.querySelector('#exportJsonBtn').addEventListener('click', handlers.onExportJson);
      root.querySelector('#importJsonInput').addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            handlers.onImportJson(reader.result);
            this.close();
          }
        };
        reader.readAsText(file);
      });

      const resetBtn = root.querySelector('#resetDataBtn');
      let resetArmed = false;
      resetBtn.addEventListener('click', () => {
        if (!resetArmed) {
          resetArmed = true;
          resetBtn.textContent = 'Click Again to Confirm Reset';
          return;
        }
        handlers.onResetData();
        this.close();
      });
    });
  }
}
