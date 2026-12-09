use serde::Serialize;
use std::process::Command;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct WslDistribution {
    pub name: String,
    pub state: String,
    pub version: Option<u8>,
    pub is_default: bool,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct WslStatus {
    pub distributions: Vec<WslDistribution>,
    pub ubuntu_installed: bool,
    pub ubuntu_wsl2_available: bool,
}

fn decode_wsl_output(bytes: &[u8]) -> String {
    let words: Vec<u16> = bytes
        .chunks_exact(2)
        .map(|pair| u16::from_le_bytes([pair[0], pair[1]]))
        .collect();
    String::from_utf16_lossy(&words)
}

fn parse_distributions(output: &str) -> Vec<WslDistribution> {
    output
        .lines()
        .filter_map(|line| {
            let line = line.trim();
            let mut columns = line.split_whitespace();
            let first_column = columns.next()?;
            if first_column.eq_ignore_ascii_case("name") {
                return None;
            }
            let (raw_name, is_default) = if first_column == "*" {
                (columns.next()?, true)
            } else {
                (first_column, first_column.starts_with('*'))
            };
            let state = columns.next()?;
            let version = columns.next()?.parse::<u8>().ok()?;
            if !matches!(state.to_ascii_lowercase().as_str(), "running" | "stopped") {
                return None;
            }
            let name = raw_name.trim_start_matches('*').to_string();
            if name.is_empty() || !matches!(version, 1 | 2) {
                return None;
            }
            Some(WslDistribution {
                name,
                state: state.to_string(),
                version: Some(version),
                is_default,
            })
        })
        .collect()
}

pub fn is_supported_ubuntu(name: &str) -> bool {
    name.to_ascii_lowercase().starts_with("ubuntu")
        && name.chars().all(|character| {
            character.is_ascii_alphanumeric() || matches!(character, '-' | '_' | '.')
        })
}

fn build_status(distributions: Vec<WslDistribution>) -> WslStatus {
    let ubuntu_installed = distributions
        .iter()
        .any(|distribution| distribution.name.to_ascii_lowercase().starts_with("ubuntu"));
    let ubuntu_wsl2_available = distributions.iter().any(|distribution| {
        is_supported_ubuntu(&distribution.name) && distribution.version == Some(2)
    });

    WslStatus {
        distributions,
        ubuntu_installed,
        ubuntu_wsl2_available,
    }
}

#[cfg(windows)]
pub fn detect_wsl() -> Result<WslStatus, String> {
    let output = Command::new("wsl.exe")
        .args(["--list", "--verbose"])
        .output()
        .map_err(|error| format!("Could not start WSL. Install or enable WSL2 first: {error}"))?;

    if !output.status.success() {
        let detail = decode_wsl_output(&output.stderr);
        return Err(if detail.trim().is_empty() {
            "WSL could not list distributions. Check that the WSL feature is enabled.".to_string()
        } else {
            detail.trim().to_string()
        });
    }

    Ok(build_status(parse_distributions(&decode_wsl_output(
        &output.stdout,
    ))))
}

#[cfg(not(windows))]
pub fn detect_wsl() -> Result<WslStatus, String> {
    Err("WSL status is available when ARGUS OS runs on Windows.".to_string())
}

#[tauri::command]
pub fn open_wsl_terminal() -> Result<(), String> {
    let status = detect_wsl()?;
    let distribution = status
        .distributions
        .iter()
        .find(|distribution| {
            is_supported_ubuntu(&distribution.name)
                && distribution.version == Some(2)
        })
        .ok_or_else(|| {
            if status.ubuntu_installed {
                "Ubuntu is installed as WSL 1. Convert it to WSL 2 before using ARGUS Linux features."
                    .to_string()
            } else {
                "Ubuntu is not installed in WSL. Use the Linux Manager setup guide.".to_string()
            }
        })?;

    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NEW_CONSOLE: u32 = 0x0000_0010;
        Command::new("wsl.exe")
            .args([
                "--distribution",
                distribution.name.as_str(),
                "--exec",
                "bash",
                "--login",
                "-i",
            ])
            .creation_flags(CREATE_NEW_CONSOLE)
            .spawn()
            .map(|_| ())
            .map_err(|error| format!("Could not start Ubuntu's interactive shell: {error}"))
    }

    #[cfg(not(windows))]
    {
        let _ = distribution;
        Err("The WSL terminal can only be opened on Windows.".to_string())
    }
}

#[cfg(test)]
mod tests {
    use super::{build_status, decode_wsl_output, parse_distributions};

    #[test]
    fn decodes_wsl_utf16_output() {
        let input: Vec<u8> = "NAME STATE VERSION\n*Ubuntu Running 2\n"
            .encode_utf16()
            .flat_map(u16::to_le_bytes)
            .collect();

        assert_eq!(
            decode_wsl_output(&input),
            "NAME STATE VERSION\n*Ubuntu Running 2\n"
        );
    }

    #[test]
    fn parses_default_and_stopped_distributions() {
        let distributions = parse_distributions(
            "  NAME          STATE           VERSION\n* Ubuntu-24.04   Running         2\n  Debian         Stopped         2\n",
        );

        assert_eq!(distributions.len(), 2);
        assert_eq!(distributions[0].name, "Ubuntu-24.04");
        assert!(distributions[0].is_default);
        assert_eq!(distributions[0].version, Some(2));
        assert_eq!(distributions[1].state, "Stopped");
        assert!(!distributions[1].is_default);
    }

    #[test]
    fn ignores_headers_and_non_distribution_lines() {
        assert!(parse_distributions(
            "NAME STATE VERSION\nWindows Subsystem for Linux has no installed distributions.\n"
        )
        .is_empty());
    }

    #[test]
    fn requires_ubuntu_on_wsl2_for_linux_features() {
        let wsl1 = build_status(parse_distributions("* Ubuntu Running 1\n"));
        assert!(wsl1.ubuntu_installed);
        assert!(!wsl1.ubuntu_wsl2_available);

        let wsl2 = build_status(parse_distributions("* Ubuntu-24.04 Running 2\n"));
        assert!(wsl2.ubuntu_installed);
        assert!(wsl2.ubuntu_wsl2_available);
    }

    #[test]
    fn rejects_unsafe_distribution_names_for_path_use() {
        assert!(super::is_supported_ubuntu("Ubuntu-24.04"));
        assert!(!super::is_supported_ubuntu("Ubuntu/../../Windows"));
    }
}
