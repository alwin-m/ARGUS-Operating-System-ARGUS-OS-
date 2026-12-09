import type { WslStatus } from '../app/WorkspaceState';

interface TerminalAppProps {
  status: WslStatus | null;
  error: string | null;
  onOpenTerminal: () => void;
}

export function TerminalApp({ status, error, onOpenTerminal }: TerminalAppProps) {
  return (
    <div className="app-panel terminal-panel">
      <p className="eyebrow">REAL LINUX SHELL</p>
      <h2>Your shell, not a simulation.</h2>
      <p className="panel-lead">ARGUS opens Ubuntu's interactive Bash in a native Windows console. Commands execute in your actual WSL distribution.</p>
      <div className="terminal-preview" aria-label="Terminal integration information">
        <div className="terminal-dots"><i /><i /><i /><span>WSL · Bash</span></div>
        <code><span>argus</span> $ wsl --distribution Ubuntu</code>
        <small>{error ?? (status?.ubuntuWsl2Available ? 'Ubuntu on WSL 2 detected. The shell opens in its own console window.' : status?.ubuntuInstalled ? 'Ubuntu is WSL 1. Convert it to WSL 2 in the Linux Manager.' : 'Ubuntu status is not ready. Check the Linux Manager.')}</small>
      </div>
      <button className="primary-button" onClick={onOpenTerminal} disabled={!status?.ubuntuWsl2Available}>Launch interactive terminal <span>↗</span></button>
      <p className="settings-footnote">PTY streaming, tabs, and in-window terminal rendering are not part of this foundation build.</p>
    </div>
  );
}
