use std::process::Command;

#[tauri::command]
pub fn open_host_files() -> Result<(), String> {
    #[cfg(windows)]
    {
        let home = std::env::var_os("USERPROFILE")
            .ok_or_else(|| "The current Windows user folder could not be found.".to_string())?;
        Command::new("explorer.exe")
            .arg(home)
            .spawn()
            .map(|_| ())
            .map_err(|error| format!("Could not open Windows File Explorer: {error}"))
    }

    #[cfg(not(windows))]
    {
        Err("Windows File Explorer is available when ARGUS OS runs on Windows.".to_string())
    }
}

#[tauri::command]
pub fn open_linux_home() -> Result<(), String> {
    #[cfg(windows)]
    {
        let status = crate::wsl::detect_wsl()?;
        let distribution = status
            .distributions
            .iter()
            .find(|distribution| {
                crate::wsl::is_supported_ubuntu(&distribution.name)
                    && distribution.version == Some(2)
            })
            .ok_or_else(|| "Ubuntu on WSL 2 is required to open Linux files.".to_string())?;
        let path = format!(r"\\wsl.localhost\{}\home", distribution.name);
        Command::new("explorer.exe")
            .arg(path)
            .spawn()
            .map(|_| ())
            .map_err(|error| format!("Could not open the Ubuntu filesystem: {error}"))
    }

    #[cfg(not(windows))]
    {
        Err("The WSL filesystem is available when ARGUS OS runs on Windows.".to_string())
    }
}

#[tauri::command]
pub fn open_external_url(url: String) -> Result<(), String> {
    validate_external_url(&url)?;

    #[cfg(windows)]
    {
        Command::new("explorer.exe")
            .arg(url)
            .spawn()
            .map(|_| ())
            .map_err(|error| format!("Could not open the Windows default browser: {error}"))
    }

    #[cfg(not(windows))]
    {
        Err("External browser launch is available when ARGUS OS runs on Windows.".to_string())
    }
}

fn validate_external_url(url: &str) -> Result<(), String> {
    let valid_scheme = url
        .get(..8)
        .is_some_and(|prefix| prefix.eq_ignore_ascii_case("https://"))
        || url
            .get(..7)
            .is_some_and(|prefix| prefix.eq_ignore_ascii_case("http://"));
    if url.len() > 2_000
        || !valid_scheme
        || url
            .chars()
            .any(|character| character.is_control() || character.is_whitespace())
    {
        return Err("Only valid HTTP or HTTPS addresses can be opened.".to_string());
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::validate_external_url;

    #[test]
    fn validates_external_urls_without_shell_interpretation() {
        assert!(validate_external_url("https://example.com").is_ok());
        assert!(validate_external_url("HTTP://example.com").is_ok());
        assert!(validate_external_url("file:///C:/Windows").is_err());
        assert!(validate_external_url("https://example.com\n--flag").is_err());
        assert!(
            validate_external_url(&format!("https://example.com/{}", "a".repeat(2_000))).is_err()
        );
    }
}
