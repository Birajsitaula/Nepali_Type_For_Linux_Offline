# Typesala — Offline Lok Sewa Typing Studio

A 100% offline, zero-backend, Monkeytype-inspired typing studio built with pure HTML, CSS, and Vanilla ES Modules JavaScript for mastering **Preeti**, **Nepali Unicode (Traditional & Romanized)**, and **English** (Lok Sewa Computer Operator / IT Operator skill tests).

## Features
- **Zero OS Keyboard Switching:** Keep Fedora's keyboard on **English (US)** and switch cleanly inside Typesala between:
  1. **Preeti (Traditional Remington)** — Full verified ASCII layout + Linux-friendly Alt shortcuts (`Alt+n` `ङ`, `Alt+r` `्र` round rakar, `Alt+o` `ॐ`, `Alt+j` `झ`, `Alt+g` `घ्`, `Alt+t` `ट्ट`) + Windows `Alt+0xxx` sequence support + optional `fonts/PREETI.TTF` `@font-face` + deterministic Devanagari preview.
  2. **Nepali Unicode (Traditional)** — MPP Remington finger layout enforcing Unicode sequence (`consonant + ि`, `\` halant conjunct joining, `[` leading reph `र्`).
  3. **Nepali Unicode (Romanized)** — Stateful phonetic mapper (`k → क`, `kh → ख`, `ksh → क्ष`, `ch → च`, `chh → छ`, `aa/A → आ/ा`, `gyn/Gy → ज्ञ`, etc.).
  4. **English** — 200 common, 1000 common, Lok Sewa IT/Office vocabulary, and official passages.
- **Lok Sewa mock test** uses five minutes of Nepali or English office passages. The timer starts with the first character. The keyboard stays visible when enabled, with next-key hints disabled during the mock. Scores are practice goals, not official exam criteria.
- **Typing studio** includes 4 instant CSS-variable themes (`Serika Dark`, `Midnight Neon`, `Nord Slate`, `Clean Paper Light`), 3-line rolling word stream, selectable animated caret (`line`, `block`, `underline`), Auto-Zen focus mode, synthesized Web Audio mechanical keystrokes, and fuzzy Command Palette (`Esc` or `Ctrl+K`).
- **Guided Curriculum & Bridge Drills:** Progressive lessons (Home Row → Top Row → Bottom Row → Numbers & Symbols → Half-Letters → Conjuncts → Official Lok Sewa Passages) + side-by-side **Preeti vs Unicode Traditional Bridge Drills** + **Custom Text Mode**.
- **Analytics & Offline Backup:** Post-test Net/Raw WPM, Accuracy, Consistency, SVG timeline chart with error (`×`) markers, Lok Sewa benchmark grading, **Practice Missed Words** button, weak-key heatmap & slowest bigrams tracker, and JSON export/import backup in `localStorage`.

## Running on Fedora Linux

1. **Direct Browser Open:** Open `index.html` directly in Firefox, Chromium, Chrome, or Brave (`file://` works out of the box via the generated offline bundle, and `http://` runs native ES Modules).
2. **Standalone Desktop Window:**
   ```bash
   ./launch.sh
   ```
   (Opens a borderless `--app` window in Chromium/Chrome/Brave if installed, or a dedicated Firefox window. Pass `--serve` to run over `http://127.0.0.1:17890`.)
3. **Install Fedora App Menu Launcher:**
   ```bash
   ./install-desktop.sh
   ```

## Keyboard Shortcuts
- `Tab` / `Tab+Enter`: Quick restart
- `Shift+Tab`: Repeat exact passage
- `Ctrl+Backspace`: Delete word
- `Esc` / `Ctrl+K`: Command Palette

## Verification & Development
Run the full unit test suite (requires Node.js):
```bash
node --test tests/*.test.mjs
```
Rebuild the `file://` offline bundle after editing any module in `src/`:
```bash
node scripts/build-bundle.mjs
```
# Nepali_Type_For_Linux_Offline
