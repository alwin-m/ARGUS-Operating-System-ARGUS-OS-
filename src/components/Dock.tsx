import type { AppId } from '../app/WorkspaceState';
import { APP_DETAILS } from '../app/WorkspaceState';

interface DockProps {
  windows: AppId[];
  activeWindow: AppId | null;
  onOpen: (id: AppId) => void;
  onActivate: (id: AppId) => void;
}

const pinnedApps: AppId[] = ['linux', 'terminal', 'files', 'browser', 'settings'];

export function Dock({ windows, activeWindow, onOpen, onActivate }: DockProps) {
  return (
    <nav className="dock" aria-label="Pinned applications">
      <button className="dock-launcher" onClick={() => onOpen('about')} aria-label="About ARGUS OS">
        <span className="brand-symbol">A</span>
      </button>
      <span className="dock-separator" />
      {pinnedApps.map((id) => {
        const running = windows.includes(id);
        const active = activeWindow === id;
        return (
          <button
            key={id}
            className={`dock-item${running ? ' is-running' : ''}${active ? ' is-selected' : ''}`}
            onClick={() => (running ? onActivate(id) : onOpen(id))}
            title={APP_DETAILS[id].title}
            aria-label={APP_DETAILS[id].title}
            aria-pressed={active}
          >
            <span className={`dock-icon icon-${id}`}>{APP_DETAILS[id].icon}</span>
            {running && <span className="running-indicator" />}
          </button>
        );
      })}
    </nav>
  );
}
