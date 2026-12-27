// Collapsible finger-color On-Screen Keyboard with live next-key, Shift/Alt highlighting,
// and optional weak-key analytics heatmap overlay.

import { QWERTY_ROWS, FINGER_LEGEND, getEnglishKeyDisplay } from '../keymaps/english.js';
import { getPreetiKeyDisplay } from '../keymaps/preeti.js';
import { getTraditionalKeyDisplay } from '../keymaps/unicodeTrad.js';
import { getRomanizedKeyDisplay } from '../keymaps/unicodeRoman.js';

export class KeyboardView {
  constructor(dockEl, legendEl, gridEl) {
    this.dockEl = dockEl;
    this.legendEl = legendEl;
    this.gridEl = gridEl;
    this.keyEls = new Map();
    this.lastTargetSig = '';
    this.renderLegend();
  }

  renderLegend() {
    this.legendEl.innerHTML = FINGER_LEGEND.map(
      (f) => `<span class="finger-dot-item"><span class="finger-dot" style="background:var(--f-${f.id})"></span>${f.label}</span>`
    ).join('');
  }

  setVisible(visible) {
    this.dockEl.classList.toggle('collapsed', !visible);
  }

  renderLayout(activeLanguage, swapTradHalant = false) {
    const frag = document.createDocumentFragment();
    this.keyEls.clear();

    for (const row of QWERTY_ROWS) {
      const rowEl = document.createElement('div');
      rowEl.className = 'kbd-row';

      for (const keyDef of row) {
        const cap = document.createElement('div');
        cap.className = `keycap finger-${keyDef.finger}${keyDef.special ? ' special' : ''}`;
        cap.style.setProperty('--kw', String(keyDef.width));
        cap.dataset.code = keyDef.code;

        let disp;
        if (activeLanguage === 'preeti') disp = getPreetiKeyDisplay(keyDef);
        else if (activeLanguage === 'unicodeTrad') disp = getTraditionalKeyDisplay(keyDef, swapTradHalant);
        else if (activeLanguage === 'unicodeRoman') disp = getRomanizedKeyDisplay(keyDef);
        else disp = getEnglishKeyDisplay(keyDef);

        if (keyDef.special) {
          const pri = document.createElement('span');
          pri.className = 'keycap-primary';
          pri.textContent = disp.primary;
          cap.appendChild(pri);
        } else {
          const top = document.createElement('div');
          top.className = 'keycap-top';
          const qw = document.createElement('span');
          qw.className = 'keycap-qwerty';
          qw.textContent = disp.qwerty;
          const sh = document.createElement('span');
          sh.className = 'keycap-shift';
          sh.textContent = disp.secondary;
          top.append(qw, sh);

          const pri = document.createElement('div');
          pri.className = 'keycap-primary';
          pri.textContent = disp.primary;

          cap.append(top, pri);
        }

        this.keyEls.set(keyDef.code, cap);
        rowEl.appendChild(cap);
      }

      frag.appendChild(rowEl);
    }

    this.gridEl.replaceChildren(frag);
    this.lastTargetSig = '';
  }

  highlightTarget(target) {
    const nextKeys = [target?.code, target?.shift ? target?.shiftSide : null, target?.alt ? 'AltLeft' : null].filter(Boolean);
    const nextSig = nextKeys.join('|');
    if (this.lastTargetSig === nextSig) return;
    this.lastTargetSig = nextSig;

    for (const el of this.keyEls.values()) {
      el.classList.remove('target-next', 'target-mod');
    }
    if (!target) return;

    const mainKey = this.keyEls.get(target.code);
    if (mainKey) {
      mainKey.classList.add('target-next');
    }
    if (target.shift && target.shiftSide) {
      const shEl = this.keyEls.get(target.shiftSide);
      if (shEl) shEl.classList.add('target-mod');
    }
    if (target.alt) {
      const altEl = this.keyEls.get('AltLeft');
      if (altEl) altEl.classList.add('target-mod');
    }
  }
}
