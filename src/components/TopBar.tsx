import { useEffect, useState } from 'react';

interface TopBarProps {
  activeApp: string;
  notificationCount: number;
  onLauncher: () => void;
  onQuickSettings: () => void;
  onNotifications: () => void;
}

function useLocalTime() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

export function TopBar({
  activeApp,
  notificationCount,
  onLauncher,
  onQuickSettings,
  onNotifications,
}: TopBarProps) {
  const now = useLocalTime();
  return (
    <header className="top-bar">
      <button className="brand-mark" onClick={onLauncher} aria-label="Open ARGUS launcher">
        <span className="brand-symbol">A</span>
        <span>ARGUS</span>
      </button>
      <div className="top-app-name">{activeApp}</div>
      <div className="top-actions">
        <button className="top-icon-button" onClick={onNotifications} aria-label="Open notifications">
          ◌{notificationCount > 0 && <span className="notification-dot" />}
        </button>
        <button className="top-icon-button" onClick={onQuickSettings} aria-label="Open quick settings">
          ◈
        </button>
        <time className="top-clock" dateTime={now.toISOString()}>
          <span>{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          <span>{now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}</span>
        </time>
      </div>
    </header>
  );
}
