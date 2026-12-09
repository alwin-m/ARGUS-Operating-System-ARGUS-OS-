use rusqlite::{params, Connection, OptionalExtension};
use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager};

use crate::wallpaper::validate_custom_wallpaper;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UserPreferences {
    pub theme: String,
    pub wallpaper: String,
    pub custom_wallpaper: Option<String>,
    pub accent: String,
}

impl Default for UserPreferences {
    fn default() -> Self {
        Self {
            theme: "dark".to_string(),
            wallpaper: "aurora".to_string(),
            custom_wallpaper: None,
            accent: "#6aa9ff".to_string(),
        }
    }
}

fn connection(app: &AppHandle) -> Result<Connection, String> {
    let directory = app
        .path()
        .app_config_dir()
        .map_err(|error| format!("Could not locate ARGUS settings folder: {error}"))?;
    std::fs::create_dir_all(&directory)
        .map_err(|error| format!("Could not create ARGUS settings folder: {error}"))?;
    let database = Connection::open(directory.join("argus.db"))
        .map_err(|error| format!("Could not open ARGUS settings database: {error}"))?;
    database
        .execute(
            "CREATE TABLE IF NOT EXISTS preferences (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                theme TEXT NOT NULL,
                wallpaper TEXT NOT NULL,
                custom_wallpaper TEXT,
                accent TEXT NOT NULL
            )",
            [],
        )
        .map_err(|error| format!("Could not initialize ARGUS settings database: {error}"))?;
    Ok(database)
}

fn validate(preferences: &UserPreferences) -> Result<(), String> {
    if !matches!(preferences.theme.as_str(), "dark" | "light") {
        return Err("Unsupported theme.".to_string());
    }
    if !matches!(
        preferences.wallpaper.as_str(),
        "aurora" | "midnight" | "dawn"
    ) {
        return Err("Unsupported wallpaper preset.".to_string());
    }
    if preferences.accent.len() != 7
        || !preferences.accent.starts_with('#')
        || !preferences.accent[1..]
            .chars()
            .all(|character| character.is_ascii_hexdigit())
    {
        return Err("Accent must be a six-digit hex color.".to_string());
    }
    validate_custom_wallpaper(preferences.custom_wallpaper.as_deref())
}

#[tauri::command]
pub fn load_preferences(app: AppHandle) -> Result<Option<UserPreferences>, String> {
    let database = connection(&app)?;
    database
        .query_row(
            "SELECT theme, wallpaper, custom_wallpaper, accent FROM preferences WHERE id = 1",
            [],
            |row| {
                Ok(UserPreferences {
                    theme: row.get(0)?,
                    wallpaper: row.get(1)?,
                    custom_wallpaper: row.get(2)?,
                    accent: row.get(3)?,
                })
            },
        )
        .optional()
        .map_err(|error| format!("Could not read ARGUS settings: {error}"))
}

#[tauri::command]
pub fn save_preferences(app: AppHandle, preferences: UserPreferences) -> Result<(), String> {
    validate(&preferences)?;
    let database = connection(&app)?;
    database
        .execute(
            "INSERT INTO preferences (id, theme, wallpaper, custom_wallpaper, accent)
             VALUES (1, ?1, ?2, ?3, ?4)
             ON CONFLICT(id) DO UPDATE SET
               theme = excluded.theme,
               wallpaper = excluded.wallpaper,
               custom_wallpaper = excluded.custom_wallpaper,
               accent = excluded.accent",
            params![
                preferences.theme,
                preferences.wallpaper,
                preferences.custom_wallpaper,
                preferences.accent
            ],
        )
        .map(|_| ())
        .map_err(|error| format!("Could not save ARGUS settings: {error}"))
}

#[cfg(test)]
mod tests {
    use super::{validate, UserPreferences};

    #[test]
    fn validates_persisted_user_preferences() {
        assert!(validate(&UserPreferences::default()).is_ok());
        assert!(validate(&UserPreferences {
            theme: "system".to_string(),
            ..UserPreferences::default()
        })
        .is_err());
        assert!(validate(&UserPreferences {
            custom_wallpaper: Some("data:image/svg+xml,<svg/>".to_string()),
            ..UserPreferences::default()
        })
        .is_err());
    }
}
