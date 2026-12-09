import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PREFERENCES,
  loadPreferences,
  normalizePreferences,
  savePreferences,
} from '../src/app/WorkspaceState';

function memoryStorage(initial?: string) {
  let value = initial ?? null;
  return {
    getItem: () => value,
    setItem: (_key: string, next: string) => { value = next; },
    get value() { return value; },
  };
}

describe('ARGUS preferences', () => {
  it('uses defaults when storage is empty or malformed', () => {
    expect(loadPreferences(memoryStorage())).toEqual(DEFAULT_PREFERENCES);
    expect(loadPreferences(memoryStorage('{broken'))).toEqual(DEFAULT_PREFERENCES);
  });

  it('normalizes invalid values and preserves supported selections', () => {
    expect(normalizePreferences({
      theme: 'neon',
      wallpaper: 'not-a-preset',
      accent: 'red',
      customWallpaper: 'file:///secret',
    })).toEqual(DEFAULT_PREFERENCES);
    expect(normalizePreferences({ theme: 'light', wallpaper: 'dawn', accent: '#aabbcc' })).toMatchObject({
      theme: 'light',
      wallpaper: 'dawn',
      accent: '#aabbcc',
    });
  });

  it('saves and reloads preferences from local storage', () => {
    const storage = memoryStorage();
    const saved = savePreferences({ ...DEFAULT_PREFERENCES, theme: 'light' }, storage);
    expect(saved.theme).toBe('light');
    expect(loadPreferences(storage)).toEqual(saved);
  });
});
