export type AppId = 'linux' | 'terminal' | 'files' | 'browser' | 'settings' | 'about';
export type Theme = 'dark' | 'light';

export interface Preferences {
  theme: Theme;
  wallpaper: string;
  customWallpaper: string | null;
  accent: string;
}

export interface WslDistribution {
  name: string;
  state: string;
  version: number | null;
  isDefault: boolean;
}

export interface WslStatus {
  distributions: WslDistribution[];
  ubuntuInstalled: boolean;
  ubuntuWsl2Available: boolean;
}

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
}

export const DEFAULT_PREFERENCES: Preferences = {
  theme: 'dark',
  wallpaper: 'aurora',
  customWallpaper: null,
  accent: '#6aa9ff',
};

export const WALLPAPERS = [
  { id: 'aurora', name: 'Aurora' },
  { id: 'midnight', name: 'Midnight' },
  { id: 'dawn', name: 'Dawn' },
] as const;

export const APP_DETAILS: Record<AppId, { title: string; icon: string }> = {
  linux: { title: 'Linux Manager', icon: '◉' },
  terminal: { title: 'Terminal', icon: '>_' },
  files: { title: 'File Explorer', icon: '▰' },
  browser: { title: 'Browser', icon: '◎' },
  settings: { title: 'Settings', icon: '⚙' },
  about: { title: 'About ARGUS', icon: 'A' },
};

export function normalizePreferences(value: unknown): Preferences {
  if (!value || typeof value !== 'object') return { ...DEFAULT_PREFERENCES };

  const candidate = value as Partial<Preferences>;
  const customWallpaper =
    typeof candidate.customWallpaper === 'string' &&
    candidate.customWallpaper.length <= 2_800_000 &&
    /^data:image\/(?:png|jpeg|webp);base64,/i.test(candidate.customWallpaper)
      ? candidate.customWallpaper
      : null;

  return {
    theme: candidate.theme === 'light' ? 'light' : 'dark',
    wallpaper:
      WALLPAPERS.some((wallpaper) => wallpaper.id === candidate.wallpaper)
        ? candidate.wallpaper!
        : DEFAULT_PREFERENCES.wallpaper,
    customWallpaper,
    accent:
      typeof candidate.accent === 'string' &&
      /^#[\da-f]{6}$/i.test(candidate.accent)
        ? candidate.accent
        : DEFAULT_PREFERENCES.accent,
  };
}

export function loadPreferences(storage: Pick<Storage, 'getItem'>): Preferences {
  try {
    const saved = storage.getItem('argus.preferences');
    return saved ? normalizePreferences(JSON.parse(saved)) : { ...DEFAULT_PREFERENCES };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function savePreferences(
  preferences: Preferences,
  storage: Pick<Storage, 'setItem'>,
): Preferences {
  const normalized = normalizePreferences(preferences);
  storage.setItem('argus.preferences', JSON.stringify(normalized));
  return normalized;
}
