import { DEFAULT_HOURLY_RATE, type OvertimeEntry } from './overtime';

const STORAGE_KEY = 'catat_lembur_entries_v1';
const RATE_STORAGE_KEY = 'catat_lembur_hourly_rate_v1';
const THEME_STORAGE_KEY = 'catat_lembur_theme_v1';

export type ThemeMode = 'light' | 'dark';

export function loadThemeMode(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'dark' || raw === 'light') return raw;
    return 'light';
  } catch {
    return 'light';
  }
}

export function saveThemeMode(theme: ThemeMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadEntries(): OvertimeEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is OvertimeEntry =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as OvertimeEntry).id === 'string' &&
        typeof (item as OvertimeEntry).dateStr === 'string' &&
        ((item as OvertimeEntry).type === 'maju' ||
          (item as OvertimeEntry).type === 'mundur' ||
          (item as OvertimeEntry).type === 'libur') &&
        typeof (item as OvertimeEntry).durationMinutes === 'number' &&
        (item as OvertimeEntry).durationMinutes > 0 &&
        typeof (item as OvertimeEntry).createdAt === 'string',
    );
  } catch {
    return [];
  }
}

export function saveEntries(entries: OvertimeEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadHourlyRate(): number {
  if (typeof window === 'undefined') return DEFAULT_HOURLY_RATE;
  try {
    const raw = window.localStorage.getItem(RATE_STORAGE_KEY);
    if (!raw) return DEFAULT_HOURLY_RATE;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed < 0) return DEFAULT_HOURLY_RATE;
    return Math.round(parsed);
  } catch {
    return DEFAULT_HOURLY_RATE;
  }
}

export function saveHourlyRate(rate: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(RATE_STORAGE_KEY, String(Math.max(0, Math.round(rate))));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function generateEntryId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `lembur-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
