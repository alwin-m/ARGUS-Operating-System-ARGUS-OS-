# Architecture and implementation status

## Structure

- `src/app/` owns desktop orchestration, window lifecycle, and typed preference/workspace data.
- `src/components/` contains the desktop chrome, launcher, dock, context menu, quick settings, notification center, and internal window frame.
- `src/apps/` contains the functional settings, Linux Manager, terminal launcher, filesystem handoff, browser handoff, and About panels.
- `src/services/tauri.ts` is the typed frontend boundary for Tauri commands.
- `src-tauri/src/db.rs` stores validated appearance preferences in SQLite under the ARGUS application config directory.
- `src-tauri/src/wsl.rs` discovers WSL distributions, parses their actual state/version, and opens an interactive Ubuntu Bash process.
- `src-tauri/src/fs_ops.rs` hands file and URL opening to Windows without invoking a shell or accepting arbitrary executable arguments.
- `src-tauri/src/sys_info.rs` detects Firefox in standard Windows installation locations and launches it only when present.
- `src-tauri/src/wallpaper.rs` validates custom wallpaper data types and enforces a size limit before persistence.
- `src-tauri/tauri.conf.json` configures the Tauri window, frontend build, content security policy, and Windows bundle targets.
- `tests/` contains focused preference persistence/validation tests; Rust tests cover WSL output parsing and external URL validation.

## Persistence

Appearance preferences are persisted in SQLite under the per-user ARGUS config directory and mirrored in the Tauri WebView's origin-scoped `localStorage` for immediate rendering and browser preview. Custom wallpapers are limited to 2 MB and accepted only as PNG, JPEG, or WebP data URLs. SQLite-backed shortcuts, workspaces, notification history, and backup are not implemented.

## Security boundaries

- The Rust backend uses fixed executable names and argument arrays. Terminal launch is a fixed `wsl.exe` invocation of Ubuntu Bash; the backend does not expose a generic command runner.
- The browser panel validates HTTP(S) URLs and opens them through the Windows default handler; websites do not receive Tauri IPC access.
- The filesystem panel opens the host's native Explorer and the Ubuntu share; ARGUS does not elevate permissions or perform destructive file operations.
- WSL setup is guidance only and requires the user to run Microsoft's installation workflow themselves.
- The WebView content security policy disallows remote scripts and connections. Appearance assets are local or data URLs.

## Not yet implemented

This foundation does not yet include a streaming PTY terminal, in-app file browsing/file operations, integrated WebView browser tabs, automated Firefox installation, APT package management, Windows host resource metrics, start/stop distribution management, multiple workspaces, update servicing, or full accessibility/UI integration tests. These require additional native services and platform testing; related controls are intentionally not represented as working features.
