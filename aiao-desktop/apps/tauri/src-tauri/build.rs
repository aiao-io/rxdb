fn main() {
    tauri_build::try_build(tauri_build::Attributes::new().app_manifest(
        tauri_build::AppManifest::new().commands(&[
            "rxdb_desktop_request",
            "desktop_workspace_path",
            "desktop_discard_generation",
            "desktop_erase_workspace",
        ]),
    ))
    .expect("build desktop workspace permissions");
}
