// Save/load and high-score persistence for the RTS mode.
//
// Strategy (tried in order):
//   1. Cloud API (/api/saves, /api/highscores) — active when the server has DATABASE_URL.
//      Identified by an anonymous device UUID persisted in localStorage.
//   2. localStorage — always available as a fallback.

import type { HighScoreEntry, SaveData } from './types';
import type { HighScoreRow } from '@/lib/api-types';

// ---------- device id ----------
const DEVICE_ID_KEY = 'farm3j_device_id';

export function getDeviceId(): string {
  if (typeof window === 'undefined') return '';
  let id = localStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
}

// ---------- localStorage keys ----------
const HIGH_SCORES_KEY = 'farm3j_highscores_v1';
const LEGACY_SAVE_KEY = 'farm3j_rts_v2';
const SLOT_KEYS = [
  'farm3j_rts_v2_slot0',
  'farm3j_rts_v2_slot1',
  'farm3j_rts_v2_slot2',
] as const;

export type SaveSlot = -1 | 0 | 1 | 2;
/** The demo plays outside the three slots: nothing is loaded, saved or cleared. */
export const NO_SLOT = -1;

// ---------- high scores ----------
function loadHighScoresLocal(): HighScoreEntry[] {
  try {
    return JSON.parse(localStorage.getItem(HIGH_SCORES_KEY) ?? '[]');
  } catch {
    return [];
  }
}

export async function loadHighScores(): Promise<HighScoreEntry[]> {
  try {
    const r = await fetch('/api/highscores?limit=10');
    if (r.ok) {
      const rows = (await r.json()) as HighScoreRow[];
      return rows.map(row => ({
        wave: row.wave,
        kills: row.kills,
        result: row.result ?? 'defeat',
        gold: row.gold ?? 0,
        time: row.time_seconds ?? 0,
        date: row.score_date ?? '',
      }));
    }
  } catch {
    // fall through
  }
  return loadHighScoresLocal();
}

export async function saveHighScore(entry: HighScoreEntry): Promise<void> {
  // Always write locally for instant feedback
  const scores = loadHighScoresLocal();
  scores.push(entry);
  scores.sort((a, b) => b.wave - a.wave || b.kills - a.kills);
  try {
    localStorage.setItem(HIGH_SCORES_KEY, JSON.stringify(scores.slice(0, 10)));
  } catch {
    /* ignore quota */
  }

  // Fire-and-forget to cloud
  try {
    void fetch('/api/highscores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceId: getDeviceId(),
        wave: entry.wave,
        kills: entry.kills,
        result: entry.result,
        gold: entry.gold,
        timeSecs: entry.time,
        scoreDate: entry.date,
      }),
    });
  } catch {
    /* ignore network errors */
  }
}

// ---------- save validation ----------
function isValidSave(d: unknown): d is SaveData {
  if (!d || typeof d !== 'object') return false;
  const s = d as SaveData;
  return (
    (s.version === 1 || s.version === 2) &&
    typeof s.resources === 'object' &&
    s.resources !== null &&
    Array.isArray(s.workers) &&
    Array.isArray(s.placedBuildings)
  );
}

// Synchronous read from localStorage — used during React render where async is not allowed.
// The async loadSave() call should be used in useEffect for cloud sync.
export function loadSaveSync(slot: SaveSlot): SaveData | null {
  if (typeof window === 'undefined' || slot === NO_SLOT) return null;
  try {
    const raw = localStorage.getItem(SLOT_KEYS[slot]);
    if (!raw) {
      if (slot === 0) {
        const legacyRaw = localStorage.getItem(LEGACY_SAVE_KEY);
        if (legacyRaw) {
          const d = JSON.parse(legacyRaw) as SaveData;
          if (isValidSave(d)) {
            writeSave(d, slot);
            localStorage.removeItem(LEGACY_SAVE_KEY);
            return d;
          }
        }
      }
      return null;
    }
    const d = JSON.parse(raw) as SaveData;
    return isValidSave(d) ? d : null;
  } catch {
    return null;
  }
}

// Synchronous high scores from localStorage — used when async is not possible.
export function loadHighScoresSync(): HighScoreEntry[] {
  return loadHighScoresLocal();
}

// ---------- slot metadata ----------
export interface SlotMeta {
  wave: number;
  savedAt: number;
  difficultyId?: string;
  slotName?: string;
}

export function loadSlotMeta(slot: SaveSlot): SlotMeta | null {
  if (typeof window === 'undefined' || slot === NO_SLOT) return null;
  try {
    const raw = localStorage.getItem(SLOT_KEYS[slot]);
    if (!raw) return null;
    const d = JSON.parse(raw) as SaveData;
    if (!isValidSave(d)) return null;
    return {
      wave: d.wave,
      savedAt: d.savedAt ?? 0,
      difficultyId: d.difficultyId,
      slotName: d.slotName,
    };
  } catch {
    return null;
  }
}

// ---------- load ----------
export async function loadSave(slot: SaveSlot): Promise<SaveData | null> {
  if (typeof window === 'undefined' || slot === NO_SLOT) return null;

  // Try cloud first
  try {
    const r = await fetch(`/api/saves?deviceId=${getDeviceId()}&slot=${slot}`);
    if (r.ok) {
      const d = (await r.json()) as SaveData | null;
      // Offline play leaves this device ahead of the cloud.
      const local = d && loadSaveSync(slot);
      if (d && isValidSave(d) && (d.savedAt ?? 0) >= (local?.savedAt ?? 0)) {
        // Mirror to localStorage so the game can access it synchronously
        try {
          localStorage.setItem(SLOT_KEYS[slot], JSON.stringify(d));
        } catch {
          /* ignore */
        }
        return d;
      }
    }
  } catch {
    // fall through to localStorage
  }

  // localStorage
  try {
    const raw = localStorage.getItem(SLOT_KEYS[slot]);
    if (!raw) {
      if (slot === 0) {
        const legacyRaw = localStorage.getItem(LEGACY_SAVE_KEY);
        if (legacyRaw) {
          const d = JSON.parse(legacyRaw) as SaveData;
          if (isValidSave(d)) {
            writeSave(d, slot);
            localStorage.removeItem(LEGACY_SAVE_KEY);
            return d;
          }
        }
      }
      return null;
    }
    const d = JSON.parse(raw) as SaveData;
    return isValidSave(d) ? d : null;
  } catch {
    return null;
  }
}

let _saveLocked = false;

export const CLOUD_SAVE_EVENT = 'farm3j:cloud-save';

function reportCloudSave(ok: boolean, local: boolean): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(CLOUD_SAVE_EVENT, { detail: { ok, local } })
  );
}

export function writeSave(data: SaveData, slot: SaveSlot): void {
  if (_saveLocked || slot === NO_SLOT) return;
  // Always write localStorage synchronously (game loop depends on this)
  let local = true;
  try {
    localStorage.setItem(SLOT_KEYS[slot], JSON.stringify(data));
  } catch {
    local = false; // quota or blocked storage
  }
  // Cloud write: never blocks the game, but the HUD is told when only this device has the save.
  try {
    void Promise.resolve(
      fetch('/api/saves', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceId: getDeviceId(), slot, data }),
      })
    ).then(
      r => reportCloudSave(!!r?.ok, local),
      () => reportCloudSave(false, local)
    );
  } catch {
    reportCloudSave(false, local);
  }
}

export function clearSave(slot: SaveSlot): void {
  if (slot === NO_SLOT) return;
  _saveLocked = true;
  try {
    localStorage.removeItem(SLOT_KEYS[slot]);
  } catch {
    /* ignore */
  }
  // Fire-and-forget cloud delete
  try {
    void fetch(`/api/saves?deviceId=${getDeviceId()}&slot=${slot}`, {
      method: 'DELETE',
      keepalive: true, // still sent if the player leaves the page
    });
  } catch {
    /* ignore */
  }
  setTimeout(() => {
    _saveLocked = false;
  }, 500);
}
