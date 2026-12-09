import { useEffect, useMemo, useRef, useState } from 'react';
import { BrowserApp } from '../apps/BrowserApp';
import { FileExplorerApp } from '../apps/FileExplorerApp';
import { LinuxManagerApp } from '../apps/LinuxManagerApp';
import { SettingsApp } from '../apps/SettingsApp';
import { TerminalApp } from '../apps/TerminalApp';
import { TopBar } from '../components/TopBar';
import { Dock } from '../components/Dock';
import { DesktopSurface } from '../components/DesktopSurface';
import { LauncherModal } from '../components/LauncherModal';
import { NotificationCenter } from '../components/NotificationCenter';
import { QuickSettings } from '../components/QuickSettings';
import { WindowManager } from './WindowManager';
import {
  APP_DETAILS,
  loadPreferences,
  savePreferences,
  type AppId,
  type NotificationItem,
  type Preferences,
  type WslStatus,
} from './WorkspaceState';
import {
  detectWsl,
  isTauri,
  loadPreferencesFromDatabase,
  openLinuxHome,
  openHostFiles,
  openUrl,
  openWslTerminal,
  savePreferencesToDatabase,
} from '../services/tauri';

export function DesktopShell() {
  const [preferences, setPreferences] = useState<Preferences>(() =>
    loadPreferences(window.localStorage),
  );
  const [windows, setWindows] = useState<AppId[]>([]);
  const [activeWindow, setActiveWindow] = useState<AppId | null>(null);
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [quickSettingsOpen, setQuickSettingsOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [wslStatus, setWslStatus] = useState<WslStatus | null>(null);
  const [wslError, setWslError] = useState<string | null>(() =>
    isTauri() ? null : 'WSL detection is available in the ARGUS Windows desktop app.',
  );
  const [refreshKey, setRefreshKey] = useState(0);
  const preferencesChanged = useRef(false);

  const appBackground = useMemo(
    () =>
      preferences.customWallpaper
        ? `url("${preferences.customWallpaper}")`
        : undefined,
    [preferences.customWallpaper],
  );

  useEffect(() => {
    document.documentElement.dataset.theme = preferences.theme;
    document.documentElement.style.setProperty('--accent', preferences.accent);
    document.documentElement.dataset.wallpaper =
      preferences.customWallpaper ? 'custom' : preferences.wallpaper;
    if (preferences.customWallpaper) {
      document.documentElement.style.setProperty('--custom-wallpaper', appBackground!);
    } else {
      document.documentElement.style.removeProperty('--custom-wallpaper');
    }
  }, [preferences, appBackground]);

  useEffect(() => {
    if (!isTauri()) return;
    void loadPreferencesFromDatabase()
      .then((saved) => {
        if (saved && !preferencesChanged.current) {
          setPreferences(savePreferences(saved, window.localStorage));
        }
      })
      .catch((error) => addNotification('Preferences could not be loaded', String(error)));
    void refreshWslStatus(false);
  }, []);

  function updatePreferences(next: Preferences) {
    preferencesChanged.current = true;
    try {
      setPreferences(savePreferences(next, window.localStorage));
      if (isTauri()) {
        void savePreferencesToDatabase(next).catch((error) =>
          addNotification('Preferences could not be saved to ARGUS settings', String(error)),
        );
      }
    } catch {
      addNotification('Preferences not saved', 'Browser storage is full or unavailable.');
      setPreferences(next);
    }
  }

  function addNotification(title: string, message: string) {
    setNotifications((current) => [
      { id: Date.now() + Math.random(), title, message },
      ...current,
    ]);
  }

  async function refreshWslStatus(showNotification = true) {
    try {
      const status = await detectWsl();
      setWslStatus(status);
      setWslError(null);
      if (showNotification) {
        addNotification(
          'Linux environment refreshed',
          status.ubuntuWsl2Available
            ? 'Ubuntu is available through WSL 2.'
            : status.ubuntuInstalled
              ? 'Ubuntu is installed, but must be converted to WSL 2.'
              : 'No Ubuntu distribution was found.',
        );
      }
    } catch (error) {
      const message = String(error);
      setWslStatus(null);
      setWslError(message);
      if (showNotification) addNotification('Linux environment unavailable', message);
    }
  }

  function openApp(id: AppId) {
    setWindows((current) => (current.includes(id) ? current : [...current, id]));
    setActiveWindow(id);
    setLauncherOpen(false);
  }

  function closeApp(id: AppId) {
    setWindows((current) => current.filter((windowId) => windowId !== id));
    setActiveWindow((current) => (current === id ? null : current));
  }

  async function openLinuxTerminal() {
    if (!isTauri()) {
      addNotification('Desktop runtime required', 'Open ARGUS OS with the Tauri desktop command to launch WSL.');
      return;
    }
    try {
      await openWslTerminal();
      addNotification('Ubuntu terminal opened', 'A native WSL shell window was started.');
    } catch (error) {
      addNotification('Could not open Ubuntu terminal', String(error));
    }
  }

  function renderApp(id: AppId) {
    switch (id) {
      case 'linux':
        return (
          <LinuxManagerApp
            status={wslStatus}
            error={wslError}
            desktopRuntime={isTauri()}
            onRefresh={() => void refreshWslStatus()}
            onOpenTerminal={openLinuxTerminal}
          />
        );
      case 'terminal':
        return (
          <TerminalApp
            status={wslStatus}
            error={wslError}
            onOpenTerminal={openLinuxTerminal}
          />
        );
      case 'files':
        return (
          <FileExplorerApp
            ubuntuInstalled={Boolean(wslStatus?.ubuntuWsl2Available)}
            desktopRuntime={isTauri()}
            onOpenWindows={() => openHostFiles().catch((error) => addNotification('File Explorer unavailable', String(error)))}
            onOpenLinux={() => openLinuxHome().catch((error) => addNotification('Linux files unavailable', String(error)))}
          />
        );
      case 'browser':
        return (
          <BrowserApp
            onOpen={(url) => openUrl(url).catch((error) => addNotification('Could not open browser', String(error)))}
            onFirefoxError={(message) => addNotification('Could not launch Firefox', message)}
          />
        );
      case 'settings':
        return <SettingsApp preferences={preferences} onChange={updatePreferences} />;
      case 'about':
        return (
          <section className="app-panel">
            <p className="eyebrow">ABOUT THIS DESKTOP</p>
            <h2>ARGUS OS</h2>
            <p>One desktop. Two environments. Unlimited possibilities.</p>
            <dl className="about-list">
              <div><dt>Developer</dt><dd>JEEN INDUSTRIES</dd></div>
              <div><dt>Version</dt><dd>0.1.0 · Foundation preview</dd></div>
              <div><dt>Runtime</dt><dd>Tauri 2 · WebView2 on Windows</dd></div>
            </dl>
          </section>
        );
    }
  }

  return (
    <main className="desktop-shell">
      <div className="desktop-backdrop" />
      <TopBar
        activeApp={activeWindow ? APP_DETAILS[activeWindow].title : 'Desktop'}
        onLauncher={() => setLauncherOpen(true)}
        onQuickSettings={() => setQuickSettingsOpen((open) => !open)}
        onNotifications={() => setNotificationsOpen((open) => !open)}
        notificationCount={notifications.length}
      />
      <DesktopSurface
        onOpenApp={openApp}
        onOpenTerminal={openLinuxTerminal}
        onOpenLauncher={() => setLauncherOpen(true)}
        refreshKey={refreshKey}
        onRefresh={() => setRefreshKey((key) => key + 1)}
      />
      <WindowManager
        windows={windows}
        activeWindow={activeWindow}
        onActivate={setActiveWindow}
        onClose={closeApp}
        renderApp={renderApp}
      />
      <Dock
        windows={windows}
        activeWindow={activeWindow}
        onOpen={openApp}
        onActivate={setActiveWindow}
      />
      {launcherOpen && <LauncherModal onOpen={openApp} onClose={() => setLauncherOpen(false)} />}
      {quickSettingsOpen && (
        <QuickSettings
          theme={preferences.theme}
          wslStatus={wslStatus}
          onToggleTheme={() =>
            updatePreferences({ ...preferences, theme: preferences.theme === 'dark' ? 'light' : 'dark' })
          }
          onOpenSettings={() => { setQuickSettingsOpen(false); openApp('settings'); }}
          onRefreshLinux={() => void refreshWslStatus()}
          onClose={() => setQuickSettingsOpen(false)}
        />
      )}
      {notificationsOpen && (
        <NotificationCenter
          notifications={notifications}
          onDismiss={(id) => setNotifications((current) => current.filter((item) => item.id !== id))}
          onClear={() => setNotifications([])}
          onClose={() => setNotificationsOpen(false)}
        />
      )}
      <span className="refresh-indicator" aria-live="polite">
        {refreshKey > 0 ? 'Desktop refreshed' : ''}
      </span>
    </main>
  );
}
