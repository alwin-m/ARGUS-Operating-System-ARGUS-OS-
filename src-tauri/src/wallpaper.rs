pub fn validate_custom_wallpaper(data_url: Option<&str>) -> Result<(), String> {
    let Some(data_url) = data_url else {
        return Ok(());
    };
    if data_url.len() > 2_800_000 {
        return Err("Custom wallpaper images must be no larger than 2 MB.".to_string());
    }
    let Some((mime, payload)) = data_url
        .strip_prefix("data:image/")
        .and_then(|value| value.split_once(";base64,"))
    else {
        return Err("Custom wallpaper must be a PNG, JPEG, or WebP image.".to_string());
    };
    if !matches!(mime, "png" | "jpeg" | "webp")
        || payload.is_empty()
        || !payload
            .bytes()
            .all(|byte| byte.is_ascii_alphanumeric() || matches!(byte, b'+' | b'/' | b'='))
    {
        return Err("Custom wallpaper must be a valid PNG, JPEG, or WebP data URL.".to_string());
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::validate_custom_wallpaper;

    #[test]
    fn only_accepts_bounded_raster_image_data_urls() {
        assert!(validate_custom_wallpaper(None).is_ok());
        assert!(validate_custom_wallpaper(Some("data:image/png;base64,AAAA")).is_ok());
        assert!(validate_custom_wallpaper(Some("data:image/svg+xml;base64,PHN2Zz4=")).is_err());
        assert!(validate_custom_wallpaper(Some("data:image/png;base64,not?base64")).is_err());
        assert!(validate_custom_wallpaper(Some(&format!(
            "data:image/png;base64,{}",
            "a".repeat(2_800_000)
        )))
        .is_err());
    }
}
