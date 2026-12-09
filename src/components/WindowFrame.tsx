import { useState } from 'react';
import type { PointerEvent, ReactNode } from 'react';
import type { AppId } from '../app/WorkspaceState';
import { APP_DETAILS } from '../app/WorkspaceState';

interface WindowFrameProps {
  id: AppId;
  active: boolean;
  onActivate: () => void;
  onClose: () => void;
  children: ReactNode;
}

export function WindowFrame({
  id,
  active,
  onActivate,
  onClose,
  children,
}: WindowFrameProps) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const details = APP_DETAILS[id];

  function moveWindow(event: PointerEvent<HTMLElement>) {
    if (!drag) return;
    setPosition((previous) => ({
      x: previous.x + event.clientX - drag.x,
      y: previous.y + event.clientY - drag.y,
    }));
    setDrag({ x: event.clientX, y: event.clientY });
  }

  return (
    <section
      className={`window-frame${active ? ' is-active' : ''}`}
      style={{ transform: `translate(${position.x}px, ${position.y}px)`, zIndex: active ? 5 : 4 }}
      onPointerDown={onActivate}
      aria-label={`${details.title} window`}
    >
      <header
        className="window-titlebar"
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          setDrag({ x: event.clientX, y: event.clientY });
        }}
        onPointerMove={moveWindow}
        onPointerUp={() => setDrag(null)}
        onPointerCancel={() => setDrag(null)}
      >
        <span className="window-app-icon">{details.icon}</span>
        <span className="window-title">{details.title}</span>
        <button className="window-close" onClick={onClose} aria-label={`Close ${details.title}`}>
          ×
        </button>
      </header>
      <div className="window-content">{children}</div>
    </section>
  );
}
