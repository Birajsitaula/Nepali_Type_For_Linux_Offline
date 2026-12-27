import test from 'node:test';
import assert from 'node:assert/strict';

import { TypingSession, evaluateLokSewaBenchmark } from '../src/engine/typingEngine.js';
import { StorageManager, STORAGE_KEY } from '../src/engine/storage.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k)
  };
}

test('TypingSession handles English typing, errors, Ctrl+Backspace, and exact metrics', () => {
  const session = new TypingSession({
    language: 'english',
    mode: 'words',
    wordCount: 3,
    exactWords: ['test', 'code', 'fast']
  });

  let now = 10000;
  for (const ch of 'test') {
    now += 150;
    session.inputChar(ch, now);
  }
  now += 150;
  session.commitSpace(now);

  // Typo then Ctrl+Backspace deleteWord, then retype `code`
  session.inputChar('x', now += 150);
  session.inputChar('y', now += 150);
  assert.equal(session.getCurrentWord().typed, 'xy');
  assert.equal(session.deleteWord(), true);
  assert.equal(session.getCurrentWord().typed, '');
  for (const ch of 'code') {
    session.inputChar(ch, now += 150);
  }
  session.commitSpace(now += 150);

  for (const ch of 'fast') {
    session.inputChar(ch, now += 150);
  }

  assert.equal(session.status, 'finished');
  const metrics = session.computeMetrics(now);
  assert.ok(metrics.netWpm > 0);
  assert.ok(metrics.rawWpm >= metrics.netWpm);
  assert.ok(metrics.accuracy < 100 && metrics.accuracy > 50);
  assert.deepEqual(metrics.missedWords, ['code']);
});

test('TypingSession handles Preeti mode keystroke sequences and missed words drill', () => {
  const session = new TypingSession({
    language: 'preeti',
    mode: 'words',
    exactWords: ['नेपाल', 'विकास']
  });

  let now = 20000;
  // Type `g]kfn` (नेपाल) accurately
  for (const ch of 'g]kfn') {
    const res = session.inputChar(ch, now += 120);
    assert.equal(res.isHit, true);
  }
  session.commitSpace(now += 120);

  // Type wrong char for विकास (`z` instead of `l`) then advance
  session.inputChar('z', now += 120);
  session.commitSpace(now += 120);
  assert.equal(session.status, 'finished');

  const metrics = session.computeMetrics(now);
  assert.deepEqual(metrics.missedWords, ['विकास']);
  assert.ok(metrics.chars.missed > 0);
});

test('TypingSession handles Nepali Unicode Traditional & Romanized mid-digraph without false error', () => {
  const tradSession = new TypingSession({
    language: 'unicodeTrad',
    mode: 'words',
    exactWords: ['विकास']
  });
  let now = 30000;
  for (const k of ['j', 'l', 's', 'f', ';']) {
    const res = tradSession.inputChar(k, now += 120, k);
    assert.equal(res.isHit, true);
  }
  assert.equal(tradSession.status, 'finished');

  const romSession = new TypingSession({
    language: 'unicodeRoman',
    mode: 'words',
    exactWords: ['खबर']
  });
  // `k` toward `ख` should compose without flagging an error!
  const kRes = romSession.inputChar('k', now += 120, 'k');
  assert.equal(kRes.isComposing, true);
  assert.equal(romSession.keystrokesIncorrect, 0);
  const hRes = romSession.inputChar('h', now += 120, 'h');
  assert.equal(hRes.isHit, true);
  for (const ch of ['a', 'b', 'a', 'r']) {
    romSession.inputChar(ch, now += 120, ch);
  }
  assert.equal(romSession.status, 'finished');
});

test('Lok Sewa benchmark grading evaluates Nepali and English targets properly', () => {
  assert.equal(evaluateLokSewaBenchmark('preeti', 22, 87).passed, true);
  assert.equal(evaluateLokSewaBenchmark('preeti', 16, 92).passed, false);
  assert.equal(evaluateLokSewaBenchmark('english', 35, 89).passed, true);
  assert.equal(evaluateLokSewaBenchmark('english', 25, 95).passed, false);
});

test('StorageManager persists, tracks weak keys/PBs, and exports/imports JSON backups', () => {
  const backend = createMemoryStorage();
  const storage = new StorageManager(backend);
  storage.updateSettings({ theme: 'midnight-neon', soundProfile: 'click' });

  const res = storage.recordRun({
    language: 'preeti',
    mode: 'time',
    subKey: '60',
    metrics: {
      netWpm: 28,
      rawWpm: 31,
      accuracy: 91,
      consistency: 88,
      elapsedSeconds: 60,
      chars: { correct: 140, incorrect: 4, extra: 1, missed: 2 }
    },
    keyEvents: [
      { key: 'l', actual: 'l', isHit: true, latencyMs: 180, bigram: null },
      { key: 'j', actual: 'k', isHit: false, latencyMs: 420, bigram: 'l→j' },
      { key: 'j', actual: 'j', isHit: true, latencyMs: 390, bigram: 'l→j' }
    ]
  });

  assert.equal(res.isNewPb, true);
  assert.equal(storage.getPersonalBest('preeti', 'time', '60').netWpm, 28);

  const report = storage.getWeakKeyReport('preeti');
  assert.equal(report.weakKeys[0].key, 'j');
  assert.equal(report.weakKeys[0].topConfusion, 'k');
  assert.equal(report.slowBigrams[0].bigram, 'l→j');

  const backupJson = storage.exportBackup();
  assert.ok(backend.getItem(STORAGE_KEY));

  const storage2 = new StorageManager(createMemoryStorage());
  const imported = storage2.importBackup(backupJson);
  assert.equal(imported.ok, true);
  assert.equal(storage2.getSettings().theme, 'midnight-neon');
  assert.equal(storage2.getPersonalBest('preeti', 'time', '60').netWpm, 28);

  const badImport = storage2.importBackup('{bad');
  assert.equal(badImport.ok, false);
});

test('mock test starts on input, cycles passages and stops at five minutes even after a delayed tick', () => {
  for (const language of ['english', 'preeti', 'unicodeTrad', 'unicodeRoman']) {
    const session = new TypingSession({ language, mode: 'mock', timeLimit: 15 });
    assert.equal(session.getRemainingSeconds(), 300);
    assert.equal(session.finishIfExpired(), false);
    const passage = [...session.sourceWords];
    assert.ok(passage.length > 100);
    session.currentWordIndex = passage.length - 2;
    session.ensureTimeBuffer();
    assert.deepEqual(session.sourceWords.slice(passage.length), passage);
    session.inputChar('a', 1000);
    assert.equal(session.finishIfExpired(300999), false);
    assert.equal(session.finishIfExpired(305000), true);
    assert.equal(session.getElapsedMs(), 300000);
    assert.equal(session.finishIfExpired(306000), false);
  }
});
