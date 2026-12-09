import type { NotificationItem } from '../app/WorkspaceState';

interface NotificationCenterProps {
  notifications: NotificationItem[];
  onDismiss: (id: number) => void;
  onClear: () => void;
  onClose: () => void;
}

export function NotificationCenter({
  notifications,
  onDismiss,
  onClear,
  onClose,
}: NotificationCenterProps) {
  return (
    <aside className="popover notification-center" aria-label="Notification center">
      <div className="popover-header">
        <div><p className="eyebrow">ACTIVITY</p><h2>Notifications</h2></div>
        <button className="window-close" onClick={onClose} aria-label="Close notifications">×</button>
      </div>
      <div className="notification-list">
        {notifications.length === 0 ? (
          <div className="empty-notifications"><span>◌</span><p>You're all caught up.</p><small>System updates will appear here.</small></div>
        ) : notifications.map((item) => (
          <article className="notification-item" key={item.id}>
            <span className="notification-icon">A</span>
            <div><strong>{item.title}</strong><p>{item.message}</p></div>
            <button className="icon-action" onClick={() => onDismiss(item.id)} aria-label={`Dismiss ${item.title}`}>×</button>
          </article>
        ))}
      </div>
      {notifications.length > 0 && <button className="text-button clear-notifications" onClick={onClear}>Clear all</button>}
    </aside>
  );
}
