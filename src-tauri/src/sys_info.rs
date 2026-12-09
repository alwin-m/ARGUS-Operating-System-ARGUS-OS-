use serde::Serialize;
use std::path::PathBuf;

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FirefoxStatus {
    pub installed: bool,
    pub executable: Option<String>,
}

fn firefox_executable() -> Option<PathBuf> {
    #[cfg(windows)]
    {
        let paths = [
            std::env::var_os("PROGRAMFILES").map(|root| {
                PathBuf::from(root)
                    .join("Mozilla Firefox")
                    .join("firefox.exe")
            }),
            std::env::var_os("PROGRAMFILES(X86)").map(|root| {
                PathBuf::from(root)
                    .join("Mozilla Firefox")
                    .join("firefox.exe")
            }),
            std::env::var_os("LOCALAPPDATA").map(|root| {
                PathBuf::from(root)
                    .join("Programs")
                    .join("Mozilla Firefox")
                    .join("firefox.exe")
            }),
        ];
        return paths.into_iter().flatten().find(|path| path.is_file());
    }
    #[cfg(not(windows))]
    {
        ["/usr/bin/firefox", "/usr/local/bin/firefox"]
            .into_iter()
            .map(PathBuf::from)
            .find(|path| path.is_file())
    }
}

#[tauri::command]
pub fn firefox_status() -> FirefoxStatus {
    let executable = firefox_executable();
    FirefoxStatus {
        installed: executable.is_some(),
        executable: executable.map(|path| path.to_string_lossy().into_owned()),
    }
}

#[tauri::command]
pub fn launch_firefox() -> Result<(), String> {
    let executable = firefox_executable().ok_or_else(|| {
        "Firefox was not found. Use Firefox's official installer if you want to install it."
            .to_string()
    })?;
    std::process::Command::new(executable)
        .spawn()
        .map(|_| ())
        .map_err(|error| format!("Could not launch Firefox: {error}"))
}
