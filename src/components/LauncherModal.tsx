import { useMemo, useState } from 'react';
import type { AppId } from '../app/WorkspaceState';
import { APP_DETAILS } from '../app/WorkspaceState';

interface LauncherModalProps {
  onOpen: (id: AppId) => void;
  onClose: () => void;
}

const apps = Object.entries(APP_DETAILS) as [AppId, (typeof APP_DETAILS)[AppId]][];

export function LauncherModal({ onOpen, onClose }: LauncherModalProps) {
  const [query, setQuery] = useState('');
  const filtered = useMemo(
    () => apps.filter(([, app]) => app.title.toLowerCase().includes(query.trim().toLowerCase())),
    [query],
  );
  return (
    <div className="modal-scrim" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="launcher-panel" role="dialog" aria-modal="true" aria-label="ARGUS application launcher">
        <div className="launcher-heading">
          <div><p className="eyebrow">ARGUS OS</p><h2>Find your next step.</h2></div>
          <button className="window-close" onClick={onClose} aria-label="Close launcher">×</button>
        </div>
        <label className="search-field">
          <span aria-hidden="true">⌕</span>
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => event.key === 'Escape' && onClose()}
            placeholder="Search apps and settings"
          />
          <kbd>ESC</kbd>
        </label>
        <p className="section-label">APPLICATIONS <span>{filtered.length}</span></p>
        <div className="launcher-grid">
          {filtered.map(([id, app]) => (
            <button key={id} className="launcher-app" onClick={() => onOpen(id)}>
              <span className={`shortcut-icon icon-${id}`}>{app.icon}</span>
              <span>{app.title}</span>
            </button>
          ))}
          {filtered.length === 0 && <p className="empty-state">No matching ARGUS apps.</p>}
        </div>
        <div className="launcher-footer"><span>JEEN INDUSTRIES</span><span>ARGUS OS · 0.1.0</span></div>
      </section>
    </div>
  );
}
