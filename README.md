# ARGUS OS

ARGUS OS is a Windows desktop workspace by **JEEN INDUSTRIES**. This repository now contains the first runnable foundation: a React/TypeScript desktop shell in Tauri 2, local appearance preferences, and native WSL discovery and launch actions.

> **Scope:** this is a foundation preview, not the complete operating system described in the product roadmap. Capabilities that are not implemented are called out in the app and in [the architecture notes](docs/ARCHITECTURE.md); no fake terminal, package manager, file-operation, or browser controls are presented as functional.

## Requirements

- Windows 10 or Windows 11 for native WSL integration and Windows installer builds.
- Node.js 22.12+ and npm.
- Rust stable and the MSVC C++ build tools.
- Microsoft WebView2 Runtime (normally included with current Windows releases).
- WSL2 and Ubuntu for the Linux Manager and terminal launch features.

The frontend can be previewed in a browser, but its Windows and WSL actions are available only in the Tauri desktop runtime.

## Development

```powershell
npm install
npm run tauri dev
```

Frontend-only commands:

```powershell
npm run dev
npm test
npm run build
```

Rust unit tests can be run with `cargo test --manifest-path src-tauri/Cargo.toml`. Tauri's native Linux build prerequisites are required to run the desktop window on Linux; WSL commands intentionally return a platform-specific message outside Windows.

## Windows package

```powershell
npm run tauri build
```

The Tauri bundler is configured to create NSIS and MSI packages. Build artifacts are written below `src-tauri/target/release/bundle/`. This command must be run on a configured Windows build host to produce the supported Windows installers.

## WSL setup

ARGUS does not silently install Windows components or Linux distributions. To install WSL and Ubuntu, open **PowerShell as Administrator**, review Microsoft's current WSL requirements, and run:

```powershell
wsl --install -d Ubuntu
```

Restart Windows if prompted, finish Ubuntu's first-run setup, then open ARGUS OS and select **Linux Manager → Check again**. ARGUS reads installed distributions with `wsl.exe --list --verbose`; its terminal action starts Ubuntu Bash in a separate native console. It does not evaluate arbitrary command strings in the ARGUS backend.

## Implemented foundation

- ARGUS desktop workspace, app launcher, internal draggable/resizable windows, dock, clock, quick settings, and in-app notification history.
- Dark/light theme, three built-in wallpapers, custom JPG/PNG/WebP wallpaper (up to 2 MB), and accent selection persisted in SQLite and local WebView storage.
- Real WSL distribution/version/state detection and explicit Ubuntu terminal launch.
- Native Windows File Explorer launch for the Windows user folder and Ubuntu filesystem.
- HTTP(S) handoff to the Windows default browser.
- Firefox installation detection and launch when it is already installed.
- Setup guidance and accessible status/error feedback when Windows or WSL facilities are unavailable.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for implemented behavior and the remaining roadmap.
