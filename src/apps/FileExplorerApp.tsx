interface FileExplorerAppProps {
  ubuntuInstalled: boolean;
  desktopRuntime: boolean;
  onOpenWindows: () => void;
  onOpenLinux: () => void;
}

export function FileExplorerApp({ ubuntuInstalled, desktopRuntime, onOpenWindows, onOpenLinux }: FileExplorerAppProps) {
  return (
    <div className="app-panel">
      <p className="eyebrow">FILES & FOLDERS</p>
      <h2>Your files, where they live.</h2>
      <p className="panel-lead">Open the native Windows file manager at your Windows home or Ubuntu filesystem. Access follows your existing OS permissions.</p>
      <div className="location-cards">
        <button className="location-card" onClick={onOpenWindows} disabled={!desktopRuntime}>
          <span className="location-icon">▰</span><strong>Windows home</strong><small>{desktopRuntime ? 'Open in File Explorer' : 'Requires ARGUS desktop app'}</small><span className="location-arrow">↗</span>
        </button>
        <button className="location-card" onClick={onOpenLinux} disabled={!desktopRuntime || !ubuntuInstalled}>
          <span className="location-icon">⌂</span><strong>Ubuntu filesystem</strong><small>{ubuntuInstalled ? 'Open in File Explorer' : 'Requires Ubuntu in WSL'}</small><span className="location-arrow">↗</span>
        </button>
      </div>
      <p className="settings-footnote">File operations use Windows File Explorer. In-app browsing and file operations are not included yet.</p>
    </div>
  );
}
