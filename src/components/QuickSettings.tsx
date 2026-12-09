import { useEffect, useState } from 'react';
import type { Theme, WslStatus } from '../app/WorkspaceState';

interface QuickSettingsProps {
  theme: Theme;
  wslStatus: WslStatus | null;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  onRefreshLinux: () => void;
  onClose: () => void;
}

export function QuickSettings({
  theme,
  wslStatus,
  onToggleTheme,
  onOpenSettings,
  onRefreshLinux,
  onClose,
}: QuickSettingsProps) {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);
  return (
    <aside className="popover quick-settings" aria-label="Quick settings">
      <div className="popover-header"><div><p className="eyebrow">CONTROL CENTER</p><h2>Quick settings</h2></div><button className="window-close" onClick={onClose} aria-label="Close quick settings">×</button></div>
      <div className="quick-grid">
        <div className="quick-tile"><span className="tile-symbol">⌁</span><strong>Network</strong><small>{online ? 'Connected' : 'Offline'}</small></div>
        <button className="quick-tile" onClick={onToggleTheme}><span className="tile-symbol">◐</span><strong>Appearance</strong><small>{theme === 'dark' ? 'Dark mode' : 'Light mode'}</small></button>
      </div>
      <div className="quick-status">
        <span className="status-led" data-state={wslStatus?.ubuntuWsl2Available ? 'ready' : 'idle'} />
        <div><strong>Linux environment</strong><small>{wslStatus?.ubuntuWsl2Available ? 'Ubuntu on WSL 2 detected' : 'WSL 2 Ubuntu not detected'}</small></div>
        <button className="icon-action" onClick={onRefreshLinux} aria-label="Refresh Linux status">↻</button>
      </div>
      <button className="secondary-button full-width" onClick={onOpenSettings}>Open Settings <span>↗</span></button>
    </aside>
  );
}
