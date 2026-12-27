import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

import { generateBundleSource } from '../scripts/build-bundle.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

test('offline-bundle.js is up to date with ES module sources', () => {
  const disk = fs.readFileSync(path.join(ROOT, 'src/offline-bundle.js'), 'utf8');
  const generated = generateBundleSource();
  assert.equal(disk, generated, 'src/offline-bundle.js is out of sync; run node scripts/build-bundle.mjs');
});

test('100% offline constraint: no external HTTP/HTTPS CDN or font URLs in app files', () => {
  const checkFiles = [
    'index.html',
    'styles/themes.css',
    'styles/main.css',
    'src/offline-bundle.js'
  ];
  for (const rel of checkFiles) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.equal(/https?:\/\//i.test(content), false, `Found external URL in ${rel}`);
  }
});

test('offline-bundle.js executes cleanly inside a DOM sandbox (simulating file:// launch)', () => {
  const bundleSrc = fs.readFileSync(path.join(ROOT, 'src/offline-bundle.js'), 'utf8');

  function makeEl(tag = 'div') {
    const classSet = new Set();
    const el = {
      tagName: tag.toUpperCase(),
      id: '',
      className: '',
      style: { setProperty() {} },
      dataset: {},
      children: [],
      textContent: '',
      value: '',
      offsetTop: 0,
      offsetLeft: 0,
      offsetWidth: 20,
      offsetHeight: 28,
      firstChild: null,
      firstElementChild: null,
      classList: {
        add: (...cls) => cls.forEach((c) => classSet.add(c)),
        remove: (...cls) => cls.forEach((c) => classSet.delete(c)),
        toggle: (c, force) => (force === undefined ? (classSet.has(c) ? classSet.delete(c) : classSet.add(c)) : (force ? classSet.add(c) : classSet.delete(c))),
        contains: (c) => classSet.has(c)
      },
      set innerHTML(_v) {},
      get innerHTML() { return ''; },
      append(...nodes) {
        this.children.push(...nodes);
        this.firstChild = this.children[0] || null;
        this.firstElementChild = this.firstChild;
      },
      appendChild(n) {
        this.children.push(n);
        this.firstChild = this.children[0] || null;
        this.firstElementChild = this.firstChild;
        return n;
      },
      replaceChildren(...nodes) {
        this.children = [...nodes];
        this.firstChild = this.children[0] || null;
        this.firstElementChild = this.firstChild;
      },
      querySelector() { return makeEl(); },
      querySelectorAll() { return []; },
      addEventListener() {},
      focus() {},
      setAttribute() {},
      getBoundingClientRect() { return { width: 600, height: 200 }; }
    };
    return el;
  }

  const docListeners = new Map();
  const els = new Map();
  const doc = {
    readyState: 'complete',
    documentElement: makeEl('html'),
    activeElement: null,
    createElement: (tag) => makeEl(tag),
    createTextNode: (t) => ({ nodeType: 3, textContent: String(t) }),
    createDocumentFragment: () => makeEl('frag'),
    getElementById: (id) => {
      if (!els.has(id)) {
        const el = makeEl('div');
        el.id = id;
        els.set(id, el);
      }
      return els.get(id);
    },
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, []);
      docListeners.get(type).push(fn);
    },
    fonts: { load: async () => [] }
  };

  const sandbox = {
    window: null,
    document: doc,
    localStorage: { getItem: () => null, setItem: () => {} },
    getComputedStyle: () => ({ getPropertyValue: () => '46px' }),
    requestAnimationFrame: (fn) => fn(),
    addEventListener() {},
    setInterval: () => 1,
    clearInterval: () => {},
    setTimeout: () => 1,
    clearTimeout: () => {},
    Date,
    Math,
    JSON,
    Set,
    Map,
    Array,
    Object,
    String,
    Number,
    Error,
    RegExp,
    console
  };
  sandbox.window = sandbox;
  doc.localStorage = sandbox.localStorage;

  vm.runInNewContext(bundleSrc, sandbox, { filename: 'offline-bundle.js' });
  const app = sandbox.__typesalaApp;
  assert.ok(app, 'Expected __typesalaApp to instantiate in sandbox');
  assert.ok(app.session, 'Expected active initial typing session');
  assert.ok(app.session.words.length > 10, 'Expected generated words in initial session');

  // Simulate typing first word's exact Preeti keystrokes + Space + Tab restart + Escape palette
  const keydownHandlers = docListeners.get('keydown') || [];
  assert.ok(keydownHandlers.length > 0);
  const firstWordPreeti = app.session.words[0].target;
  for (const ch of firstWordPreeti) {
    keydownHandlers.forEach((fn) => fn({
      key: ch,
      ctrlKey: false,
      metaKey: false,
      altKey: false,
      shiftKey: false,
      preventDefault() {}
    }));
  }
  assert.equal(app.session.words[0].typed, firstWordPreeti);
  keydownHandlers.forEach((fn) => fn({
    key: ' ',
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    shiftKey: false,
    preventDefault() {}
  }));
  assert.equal(app.session.currentWordIndex, 1);

  // Command palette open via Escape
  keydownHandlers.forEach((fn) => fn({
    key: 'Escape',
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    shiftKey: false,
    preventDefault() {}
  }));
  assert.equal(app.palette.isOpen, true);
  app.palette.close();

  // Tab quick restart
  keydownHandlers.forEach((fn) => fn({
    key: 'Tab',
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    shiftKey: false,
    preventDefault() {}
  }));
  assert.equal(app.session.currentWordIndex, 0);
  assert.equal(app.session.status, 'idle');

  // Verify rapid 100-keystroke burst (zero throttling, O(1) incremental DOM updates)
  const t0 = performance.now();
  let wordsTyped = 0;
  let totalKeys = 0;
  while (totalKeys < 100 && app.session.words[wordsTyped]) {
    const target = app.session.words[wordsTyped].target;
    for (const ch of target) {
      keydownHandlers.forEach((fn) => fn({
        key: ch,
        ctrlKey: false,
        metaKey: false,
        altKey: false,
        shiftKey: false,
        preventDefault() {}
      }));
      totalKeys += 1;
    }
    keydownHandlers.forEach((fn) => fn({
      key: ' ',
      ctrlKey: false,
      metaKey: false,
      altKey: false,
      shiftKey: false,
      preventDefault() {}
    }));
    wordsTyped += 1;
  }
  const elapsed = performance.now() - t0;
  assert.equal(app.session.currentWordIndex, wordsTyped);
  assert.ok(elapsed < 250, `Expected 100+ rapid keystrokes to process fast, took ${elapsed.toFixed(1)}ms`);
});
