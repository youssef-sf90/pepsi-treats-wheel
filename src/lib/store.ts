import { CONFIG_VERSION, DEFAULT_CONFIG } from './defaults';
import type { Config, Win } from './types';

const CONFIG_KEY = 'pepsi-wheel:config:v1';
const LOG_KEY = 'pepsi-wheel:log:v1';

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

export function loadConfig(): Config {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return clone(DEFAULT_CONFIG);
    const parsed = JSON.parse(raw) as Partial<Config>;
    if ((parsed.version ?? 1) < CONFIG_VERSION) {
      // Saved setup predates the current prize list: switch to the new defaults but keep PIN and settings.
      const fresh = clone(DEFAULT_CONFIG);
      fresh.settings = { ...fresh.settings, ...(parsed.settings ?? {}) };
      saveConfig(fresh);
      return fresh;
    }
    return {
      version: CONFIG_VERSION,
      prizes: parsed.prizes ?? clone(DEFAULT_CONFIG.prizes),
      slices: parsed.slices ?? clone(DEFAULT_CONFIG.slices),
      settings: { ...DEFAULT_CONFIG.settings, ...(parsed.settings ?? {}) },
    };
  } catch {
    return clone(DEFAULT_CONFIG);
  }
}

export function saveConfig(cfg: Config) {
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
  } catch {
    /* storage unavailable: keep running in memory */
  }
}

export function resetConfig(): Config {
  const cfg = clone(DEFAULT_CONFIG);
  saveConfig(cfg);
  return cfg;
}

export function loadLog(): Win[] {
  try {
    const raw = localStorage.getItem(LOG_KEY);
    return raw ? (JSON.parse(raw) as Win[]) : [];
  } catch {
    return [];
  }
}

export function saveLog(log: Win[]) {
  try {
    localStorage.setItem(LOG_KEY, JSON.stringify(log));
  } catch {
    /* ignore */
  }
}

export function appendWin(win: Win) {
  const log = loadLog();
  log.push(win);
  saveLog(log);
}

export function clearLog() {
  saveLog([]);
}
