import { useEffect, useState } from 'react';
import { getFirefoxStatus, isTauri, launchFirefox } from '../services/tauri';

interface BrowserAppProps {
  onOpen: (url: string) => void;
  onFirefoxError: (message: string) => void;
}

export function BrowserApp({ onOpen, onFirefoxError }: BrowserAppProps) {
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [firefoxInstalled, setFirefoxInstalled] = useState<boolean | null>(null);

  useEffect(() => {
    if (!isTauri()) return;
    void getFirefoxStatus()
      .then((status) => setFirefoxInstalled(status.installed))
      .catch(() => setFirefoxInstalled(false));
  }, []);

  function openAddress() {
    const trimmed = address.trim();
    if (!trimmed) return;
    const url = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : trimmed.includes('.') && !/\s/.test(trimmed)
        ? `https://${trimmed}`
        : `https://www.google.com/search?q=${encodeURIComponent(trimmed)}`;
    if (url.length > 2000) {
      setError('That address is too long.');
      return;
    }
    setError('');
    onOpen(url);
  }

  return (
    <div className="app-panel">
      <p className="eyebrow">WEB BROWSER</p>
      <h2>The web, your way.</h2>
      <p className="panel-lead">Enter a web address or search. ARGUS hands navigation to your Windows default browser, preserving its own security protections.</p>
      <form className="browser-launch-form" onSubmit={(event) => { event.preventDefault(); openAddress(); }}>
        <label htmlFor="browser-address">Address or search</label>
        <div className="browser-address-row">
          <span>⌕</span>
          <input id="browser-address" value={address} onChange={(event) => setAddress(event.target.value)} placeholder="https://example.com" autoComplete="url" />
          <button className="primary-button" type="submit">Open <span>↗</span></button>
        </div>
        {error && <p className="form-message" role="alert">{error}</p>}
      </form>
      <div className="browser-engine-card"><span className="engine-icon">◎</span><div><strong>Windows default browser</strong><small>Opened as a separate application. ARGUS does not embed or impersonate Firefox.</small></div></div>
      <div className="firefox-card">
        <div><strong>Mozilla Firefox</strong><small>{firefoxInstalled === null ? 'Check availability in the desktop app.' : firefoxInstalled ? 'Detected on this Windows device.' : 'Not detected. ARGUS will not install it without your permission.'}</small></div>
        {firefoxInstalled && <button className="secondary-button" onClick={() => void launchFirefox().catch((reason) => onFirefoxError(String(reason)))}>Launch Firefox <span>↗</span></button>}
        {firefoxInstalled === false && <button className="secondary-button" onClick={() => onOpen('https://www.mozilla.org/firefox/new/')}>Install info <span>↗</span></button>}
      </div>
      <p className="settings-footnote">Integrated WebView tabs, bookmarks, and downloads are not included yet.</p>
    </div>
  );
}
