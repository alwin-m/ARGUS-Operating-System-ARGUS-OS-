import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import {
  WALLPAPERS,
  type Preferences,
} from '../app/WorkspaceState';

interface SettingsAppProps {
  preferences: Preferences;
  onChange: (preferences: Preferences) => void;
}

const accents = ['#6aa9ff', '#8e83ff', '#42c9a5', '#f0a36f'];

export function SettingsApp({ preferences, onChange }: SettingsAppProps) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');

  function chooseWallpaper(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setMessage('Choose a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > 2_000_000) {
      setMessage('For this preview, custom wallpaper images must be under 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      onChange({ ...preferences, customWallpaper: reader.result });
      setMessage('Custom wallpaper saved on this device.');
    };
    reader.onerror = () => setMessage('The selected image could not be read.');
    reader.readAsDataURL(file);
  }

  return (
    <div className="app-panel settings-panel">
      <p className="eyebrow">PERSONALIZATION</p>
      <h2>Make it yours.</h2>
      <p className="panel-lead">Your choices stay on this device and never change Windows personalization.</p>
      <section className="settings-section">
        <div className="settings-heading"><h3>Appearance</h3><span>Theme</span></div>
        <div className="theme-choices">
          {(['dark', 'light'] as const).map((theme) => (
            <button
              key={theme}
              className={`theme-choice theme-preview-${theme}${preferences.theme === theme ? ' selected' : ''}`}
              onClick={() => onChange({ ...preferences, theme })}
              aria-pressed={preferences.theme === theme}
            >
              <span className="theme-swatch"><i /><i /><i /></span>
              <span>{theme === 'dark' ? 'ARGUS Dark' : 'ARGUS Light'}</span>
            </button>
          ))}
        </div>
      </section>
      <section className="settings-section">
        <div className="settings-heading"><h3>Desktop wallpaper</h3><span>Built-in & custom</span></div>
        <div className="wallpaper-options">
          {WALLPAPERS.map((wallpaper) => (
            <button
              key={wallpaper.id}
              className={`wallpaper-choice wallpaper-${wallpaper.id}${!preferences.customWallpaper && preferences.wallpaper === wallpaper.id ? ' selected' : ''}`}
              onClick={() => onChange({ ...preferences, wallpaper: wallpaper.id, customWallpaper: null })}
              aria-label={`Set ${wallpaper.name} wallpaper`}
              aria-pressed={!preferences.customWallpaper && preferences.wallpaper === wallpaper.id}
            >
              <span>{wallpaper.name}</span>
            </button>
          ))}
        </div>
        <input ref={fileInput} className="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseWallpaper} />
        <button className="secondary-button" onClick={() => fileInput.current?.click()}>Choose image <span>↗</span></button>
        {preferences.customWallpaper && (
          <button className="text-button" onClick={() => onChange({ ...preferences, customWallpaper: null })}>Restore built-in wallpaper</button>
        )}
        {message && <p className="form-message" role="status">{message}</p>}
      </section>
      <section className="settings-section">
        <div className="settings-heading"><h3>Accent color</h3><span>Interface highlight</span></div>
        <div className="accent-options" role="group" aria-label="Accent color">
          {accents.map((accent) => (
            <button
              key={accent}
              className={`accent-dot${preferences.accent === accent ? ' selected' : ''}`}
              style={{ backgroundColor: accent }}
              onClick={() => onChange({ ...preferences, accent })}
              aria-label={`Set accent color ${accent}`}
              aria-pressed={preferences.accent === accent}
            />
          ))}
        </div>
      </section>
      <p className="settings-footnote">Preferences persist locally on this device.</p>
    </div>
  );
}
