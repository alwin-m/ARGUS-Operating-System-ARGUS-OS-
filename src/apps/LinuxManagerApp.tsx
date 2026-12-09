import type { WslStatus } from '../app/WorkspaceState';

interface LinuxManagerAppProps {
  status: WslStatus | null;
  error: string | null;
  desktopRuntime: boolean;
  onRefresh: () => void;
  onOpenTerminal: () => void;
}

export function LinuxManagerApp({ status, error, desktopRuntime, onRefresh, onOpenTerminal }: LinuxManagerAppProps) {
  const ubuntu = status?.distributions.find((distribution) =>
    distribution.name.toLowerCase().startsWith('ubuntu'),
  );
  const convertCommand =
    ubuntu && /^[A-Za-z0-9._-]+$/.test(ubuntu.name)
      ? `wsl --set-version "${ubuntu.name}" 2`
      : 'Use wsl --set-version with the Ubuntu distribution name and version 2.';
  return (
    <div className="app-panel">
      <p className="eyebrow">LINUX ENVIRONMENT</p>
      <h2>Windows meets Linux.</h2>
      <p className="panel-lead">ARGUS queries the installed WSL distributions on this Windows device.</p>
      <div className={`environment-card${status?.ubuntuWsl2Available ? ' is-ready' : ''}`}>
        <span className="environment-icon">◉</span>
        <div><strong>Windows Subsystem for Linux</strong><p>{error ?? (status ? `${status.distributions.length} distribution${status.distributions.length === 1 ? '' : 's'} detected` : 'Checking WSL status…')}</p></div>
        <span className="status-pill">{!desktopRuntime ? 'Desktop required' : error ? 'Unavailable' : status?.ubuntuWsl2Available ? 'Ubuntu ready' : status?.ubuntuInstalled ? 'WSL 2 required' : status ? 'Not configured' : 'Checking'}</span>
      </div>
      {status?.distributions.map((distro) => (
        <div className="distro-row" key={distro.name}>
          <span className="distro-mark">U</span>
          <span className="distro-name">{distro.name}{distro.isDefault && <small>DEFAULT</small>}</span>
          <span className="distro-state"><i />{distro.state} · WSL {distro.version ?? '—'}</span>
        </div>
      ))}
      {desktopRuntime && !status?.ubuntuWsl2Available && (
        <div className="setup-guide">
          <p className="eyebrow">SETUP GUIDE</p>
          <h3>{status?.ubuntuInstalled ? 'Ubuntu needs WSL 2.' : 'Ubuntu is not available yet.'}</h3>
          <p>Use an elevated Windows PowerShell to install or convert Ubuntu when you choose. This application does not install system components automatically.</p>
          <code>{status?.ubuntuInstalled ? convertCommand : 'wsl --install -d Ubuntu'}</code>
          <small>Restart Windows if requested, then return and select Check again.</small>
        </div>
      )}
      <div className="action-row">
        <button className="secondary-button" onClick={onRefresh} disabled={!desktopRuntime}>Check again <span>↻</span></button>
        <button className="primary-button" onClick={onOpenTerminal} disabled={!status?.ubuntuWsl2Available}>Open Ubuntu terminal <span>↗</span></button>
      </div>
    </div>
  );
}
