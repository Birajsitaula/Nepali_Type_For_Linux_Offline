// LocalStorage persistence for settings, personal bests, history,
// per-character / bigram weak-key analytics, and JSON export/import backup.

export const STORAGE_KEY = 'typesala_offline_v1';
export const BACKUP_SCHEMA_VERSION = 1;

export const DEFAULT_SETTINGS = {
  theme: 'serika-dark',
  language: 'preeti',
  mode: 'time',
  timeLimit: 60,
  wordCount: 25,
  lessonId: 'home-row',
  bridgeId: 'bridge-short-i',
  bridgeLayout: 'preeti',
  englishVariant: 'loksewa',
  nepaliVariant: 'loksewa',
  caretStyle: 'line',      // 'line' | 'block' | 'underline'
  fontSize: 'md',          // 'sm' | 'md' | 'lg' | 'xl'
  soundProfile: 'thock',   // 'thock' | 'click' | 'typewriter' | 'off'
  soundVolume: 0.55,
  showKeyboard: true,
  autoZen: true,
  showPreetiHint: true,
  showLivePreview: true,
  swapTradHalant: false,
  preetiRenderMode: 'auto', // 'auto' | 'unicode' | 'ttf'
  customPreetiFontDataUrl: null,
  customText: ''
};

function createEmptyAnalytics() {
  return {
    preeti: { keys: {}, bigrams: {} },
    unicodeTrad: { keys: {}, bigrams: {} },
    unicodeRoman: { keys: {}, bigrams: {} },
    english: { keys: {}, bigrams: {} }
  };
}

export function createInitialStore() {
  return {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    settings: { ...DEFAULT_SETTINGS },
    personalBests: {},
    history: [],
    analytics: createEmptyAnalytics()
  };
}

function getStorageBackend(customBackend = null) {
  if (customBackend) return customBackend;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export class StorageManager {
  constructor(backend = null) {
    this.backend = backend;
    this.state = this.load();
  }

  load() {
    const store = createInitialStore();
    const ls = getStorageBackend(this.backend);
    if (!ls) return store;
    try {
      const raw = ls.getItem(STORAGE_KEY);
      if (!raw) return store;
      const parsed = JSON.parse(raw);
      return this.mergeWithDefaults(parsed);
    } catch {
      return store;
    }
  }

  mergeWithDefaults(parsed) {
    const base = createInitialStore();
    if (!parsed || typeof parsed !== 'object') return base;
    return {
      schemaVersion: BACKUP_SCHEMA_VERSION,
      settings: { ...base.settings, ...(parsed.settings || {}) },
      personalBests: { ...(parsed.personalBests || {}) },
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 150) : [],
      analytics: {
        preeti: { keys: {}, bigrams: {}, ...(parsed.analytics?.preeti || {}) },
        unicodeTrad: { keys: {}, bigrams: {}, ...(parsed.analytics?.unicodeTrad || {}) },
        unicodeRoman: { keys: {}, bigrams: {}, ...(parsed.analytics?.unicodeRoman || {}) },
        english: { keys: {}, bigrams: {}, ...(parsed.analytics?.english || {}) }
      }
    };
  }

  save() {
    const ls = getStorageBackend(this.backend);
    if (!ls) return false;
    try {
      ls.setItem(STORAGE_KEY, JSON.stringify(this.state));
      return true;
    } catch {
      return false;
    }
  }

  getSettings() {
    return this.state.settings;
  }

  updateSettings(patch) {
    this.state.settings = { ...this.state.settings, ...patch };
    this.save();
    return this.state.settings;
  }

  getPersonalBestKey(language, mode, subKey) {
    return `${language}:${mode}:${subKey}`;
  }

  getPersonalBest(language, mode, subKey) {
    return this.state.personalBests[this.getPersonalBestKey(language, mode, subKey)] || null;
  }

  recordRun({ language, mode, subKey, metrics, keyEvents }) {
    const pbKey = this.getPersonalBestKey(language, mode, subKey);
    const prevPb = this.state.personalBests[pbKey];
    const isQualified = metrics.accuracy >= 65 && metrics.elapsedSeconds >= 5;
    let isNewPb = false;

    if (isQualified && (!prevPb || metrics.netWpm > prevPb.netWpm || (metrics.netWpm === prevPb.netWpm && metrics.accuracy > prevPb.accuracy))) {
      isNewPb = true;
      this.state.personalBests[pbKey] = {
        netWpm: metrics.netWpm,
        rawWpm: metrics.rawWpm,
        accuracy: metrics.accuracy,
        consistency: metrics.consistency,
        date: new Date().toISOString()
      };
    }

    this.state.history.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date: new Date().toISOString(),
      language,
      mode,
      subKey,
      netWpm: metrics.netWpm,
      rawWpm: metrics.rawWpm,
      accuracy: metrics.accuracy,
      consistency: metrics.consistency,
      elapsedSeconds: metrics.elapsedSeconds,
      chars: metrics.chars
    });
    if (this.state.history.length > 150) {
      this.state.history.length = 150;
    }

    // Aggregate per-key and bigram analytics
    if (!this.state.analytics[language]) {
      this.state.analytics[language] = { keys: {}, bigrams: {} };
    }
    const bucket = this.state.analytics[language];
    for (const ev of keyEvents || []) {
      if (!ev.key || ev.key === ' ') continue;
      if (!bucket.keys[ev.key]) {
        bucket.keys[ev.key] = { attempts: 0, misses: 0, totalLatencyMs: 0, confusedWith: {} };
      }
      const kStat = bucket.keys[ev.key];
      kStat.attempts += 1;
      if (ev.latencyMs > 0 && ev.latencyMs < 3500) {
        kStat.totalLatencyMs += ev.latencyMs;
      }
      if (!ev.isHit) {
        kStat.misses += 1;
        if (ev.actual && ev.actual !== ev.key) {
          kStat.confusedWith[ev.actual] = (kStat.confusedWith[ev.actual] || 0) + 1;
        }
      }

      if (ev.bigram) {
        if (!bucket.bigrams[ev.bigram]) {
          bucket.bigrams[ev.bigram] = { count: 0, totalLatencyMs: 0, misses: 0 };
        }
        const bStat = bucket.bigrams[ev.bigram];
        bStat.count += 1;
        if (ev.latencyMs > 0 && ev.latencyMs < 3500) {
          bStat.totalLatencyMs += ev.latencyMs;
        }
        if (!ev.isHit) bStat.misses += 1;
      }
    }

    this.save();
    return { isNewPb, pb: this.state.personalBests[pbKey] || prevPb || null };
  }

  getWeakKeyReport(language) {
    const bucket = this.state.analytics[language] || { keys: {}, bigrams: {} };
    const weakKeys = Object.entries(bucket.keys)
      .filter(([, s]) => s.attempts >= 1)
      .map(([key, s]) => {
        const errorRate = Math.round((s.misses / s.attempts) * 100);
        const avgMs = Math.round(s.totalLatencyMs / Math.max(1, s.attempts));
        const topConfusion = Object.entries(s.confusedWith || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
        return { key, attempts: s.attempts, misses: s.misses, errorRate, avgMs, topConfusion };
      })
      .sort((a, b) => (b.misses - a.misses) || (b.errorRate - a.errorRate) || (b.avgMs - a.avgMs));

    const slowBigrams = Object.entries(bucket.bigrams)
      .filter(([, s]) => s.count >= 2)
      .map(([bigram, s]) => ({
        bigram,
        count: s.count,
        avgMs: Math.round(s.totalLatencyMs / Math.max(1, s.count)),
        misses: s.misses
      }))
      .sort((a, b) => b.avgMs - a.avgMs);

    return { weakKeys, slowBigrams, rawKeys: bucket.keys };
  }

  exportBackup() {
    return JSON.stringify(
      {
        app: 'Typesala',
        exportedAt: new Date().toISOString(),
        ...this.state
      },
      null,
      2
    );
  }

  importBackup(jsonText) {
    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      return { ok: false, error: 'Invalid JSON file.' };
    }
    if (!parsed || typeof parsed !== 'object' || (!parsed.settings && !parsed.history && !parsed.personalBests)) {
      return { ok: false, error: 'Backup JSON does not match Typesala schema.' };
    }
    this.state = this.mergeWithDefaults(parsed);
    this.save();
    return { ok: true, state: this.state };
  }

  resetAll() {
    this.state = createInitialStore();
    this.save();
    return this.state;
  }
}
