import { invoke } from '@tauri-apps/api/core';
import type { Preferences, WslStatus } from '../app/WorkspaceState';

declare global {
  interface Window {
    __TAURI_INTERNALS__?: unknown;
  }
}

export function isTauri() {
  return typeof window !== 'undefined' && window.__TAURI_INTERNALS__ !== undefined;
}

export function detectWsl() {
  return invoke<WslStatus>('detect_wsl');
}

export function loadPreferencesFromDatabase() {
  return invoke<Preferences | null>('load_preferences');
}

export function savePreferencesToDatabase(preferences: Preferences) {
  return invoke<void>('save_preferences', { preferences });
}

export function openWslTerminal() {
  return invoke('open_wsl_terminal');
}

export function getFirefoxStatus() {
  return invoke<{ installed: boolean; executable: string | null }>('firefox_status');
}

export function launchFirefox() {
  return invoke('launch_firefox');
}

export function openHostFiles() {
  return invoke('open_host_files');
}

export function openLinuxHome() {
  return invoke('open_linux_home');
}

export function openUrl(url: string) {
  if (!isTauri()) {
    const opened = window.open(url, '_blank', 'noopener,noreferrer');
    return opened ? Promise.resolve() : Promise.reject(new Error('The browser blocked the new tab.'));
  }
  return invoke('open_external_url', { url });
}
