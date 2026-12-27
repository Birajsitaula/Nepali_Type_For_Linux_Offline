// Fuzzy Command Palette (Esc or Ctrl+K) for hands-free control over themes,
// languages, modes, durations, caret styles, font sizes, sound, and tools.

function fuzzyScore(query, target) {
  if (!query) return 1;
  const q = query.toLowerCase().trim();
  const t = target.toLowerCase();
  if (t.includes(q)) return 100 - t.indexOf(q);
  let qi = 0;
  let score = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti += 1) {
    if (t[ti] === q[qi]) {
      qi += 1;
      score += 3;
    }
  }
  return qi === q.length ? score : -1;
}

export class PaletteView {
  constructor(backdropEl, inputEl, listEl) {
    this.backdropEl = backdropEl;
    this.inputEl = inputEl;
    this.listEl = listEl;
    this.commands = [];
    this.filtered = [];
    this.selectedIdx = 0;
    this.isOpen = false;
    this.onClose = null;

    this.inputEl.addEventListener('input', () => {
      this.selectedIdx = 0;
      this.renderList();
    });

    this.inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (this.filtered.length > 0) {
          this.selectedIdx = (this.selectedIdx + 1) % this.filtered.length;
          this.renderList();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (this.filtered.length > 0) {
          this.selectedIdx = (this.selectedIdx - 1 + this.filtered.length) % this.filtered.length;
          this.renderList();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const item = this.filtered[this.selectedIdx];
        if (item) {
          this.close();
          item.run();
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        this.close();
      }
    });

    this.backdropEl.addEventListener('click', (e) => {
      if (e.target === this.backdropEl) this.close();
    });
  }

  open(commands, onClose = null) {
    this.commands = commands;
    this.onClose = onClose;
    this.isOpen = true;
    this.selectedIdx = 0;
    this.inputEl.value = '';
    this.backdropEl.classList.add('open');
    this.renderList();
    requestAnimationFrame(() => this.inputEl.focus());
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.backdropEl.classList.remove('open');
    if (this.onClose) this.onClose();
  }

  renderList() {
    const q = this.inputEl.value;
    this.filtered = this.commands
      .map((cmd) => ({ cmd, score: fuzzyScore(q, `${cmd.group} ${cmd.label} ${cmd.keywords || ''}`) }))
      .filter((x) => x.score >= 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.cmd);

    if (this.selectedIdx >= this.filtered.length) this.selectedIdx = 0;

    if (this.filtered.length === 0) {
      this.listEl.innerHTML = `<div style="padding:16px;color:var(--sub-alt-color);font-size:13px;">No matching command.</div>`;
      return;
    }

    const frag = document.createDocumentFragment();
    this.filtered.forEach((cmd, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `palette-item${idx === this.selectedIdx ? ' selected' : ''}`;

      const left = document.createElement('span');
      left.textContent = cmd.label;

      const right = document.createElement('span');
      right.className = 'palette-group-tag';
      right.textContent = cmd.active ? `${cmd.group} • active` : cmd.group;

      btn.append(left, right);
      btn.addEventListener('click', () => {
        this.close();
        cmd.run();
      });
      frag.appendChild(btn);
    });
    this.listEl.replaceChildren(frag);
    const activeEl = this.listEl.children[this.selectedIdx];
    if (activeEl && activeEl.scrollIntoView) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }
}
