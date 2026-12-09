import { useState } from 'react';
import type { AppId } from '../app/WorkspaceState';
import { APP_DETAILS } from '../app/WorkspaceState';

interface DesktopSurfaceProps {
  onOpenApp: (id: AppId) => void;
  onOpenTerminal: () => void;
  onOpenLauncher: () => void;
  refreshKey: number;
  onRefresh: () => void;
}

const desktopApps: AppId[] = ['linux', 'terminal', 'files', 'browser'];

export function DesktopSurface({
  onOpenApp,
  onOpenTerminal,
  onOpenLauncher,
  refreshKey,
  onRefresh,
}: DesktopSurfaceProps) {
  const [context, setContext] = useState<{ x: number; y: number } | null>(null);

  return (
    <section
      className="desktop-surface"
      aria-label="ARGUS desktop"
      onContextMenu={(event) => {
        event.preventDefault();
        setContext({ x: Math.min(event.clientX, window.innerWidth - 220), y: Math.min(event.clientY, window.innerHeight - 190) });
      }}
      onClick={() => context && setContext(null)}
    >
      <div className="desktop-welcome">
        <p className="eyebrow">YOUR WORKSPACE</p>
        <h1>One desktop.<br /><span>Two environments.</span></h1>
        <p className="welcome-copy">A focused workspace for Windows and Linux.</p>
        <button className="primary-button" onClick={onOpenLauncher}>Explore ARGUS <span>↗</span></button>
      </div>
      <div className="desktop-shortcuts" key={refreshKey}>
        {desktopApps.map((id, index) => (
          <button
            key={id}
            className="desktop-shortcut"
            style={{ animationDelay: `${index * 45}ms` }}
            onDoubleClick={() => onOpenApp(id)}
            onClick={() => onOpenApp(id)}
            aria-label={`Open ${APP_DETAILS[id].title}`}
          >
            <span className={`shortcut-icon icon-${id}`}>{APP_DETAILS[id].icon}</span>
            <span>{APP_DETAILS[id].title}</span>
          </button>
        ))}
      </div>
      {context && (
        <div
          className="context-menu"
          style={{ left: context.x, top: context.y }}
          onClick={(event) => event.stopPropagation()}
          role="menu"
        >
          <button role="menuitem" onClick={() => { onOpenApp('settings'); setContext(null); }}>Personalization</button>
          <button role="menuitem" onClick={() => { onOpenApp('files'); setContext(null); }}>Open File Explorer</button>
          <button role="menuitem" onClick={() => { onOpenTerminal(); setContext(null); }}>Open Linux terminal</button>
          <button role="menuitem" onClick={() => { onRefresh(); setContext(null); }}>Refresh desktop</button>
        </div>
      )}
    </section>
  );
}
