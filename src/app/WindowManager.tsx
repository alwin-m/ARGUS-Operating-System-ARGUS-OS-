import type { ReactNode } from 'react';
import type { AppId } from './WorkspaceState';
import { WindowFrame } from '../components/WindowFrame';

interface WindowManagerProps {
  windows: AppId[];
  activeWindow: AppId | null;
  onActivate: (id: AppId) => void;
  onClose: (id: AppId) => void;
  renderApp: (id: AppId) => ReactNode;
}

export function WindowManager({
  windows,
  activeWindow,
  onActivate,
  onClose,
  renderApp,
}: WindowManagerProps) {
  return (
    <div className="window-layer" aria-label="Open applications">
      {windows.map((id) => (
        <WindowFrame
          key={id}
          id={id}
          active={activeWindow === id}
          onActivate={() => onActivate(id)}
          onClose={() => onClose(id)}
        >
          {renderApp(id)}
        </WindowFrame>
      ))}
    </div>
  );
}
