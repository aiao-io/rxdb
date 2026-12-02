#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod workspace;

use aiao_rxdb_tauri::commands::{self, DesktopHost};
use tauri::{Manager, State};
use workspace::Workspace;

const MAIN_WINDOW: &str = "main";

struct WorkspaceState(Result<Workspace, String>);

impl WorkspaceState {
    fn open(app: &tauri::App) -> Self {
        let workspace = app
            .path()
            .app_local_data_dir()
            .map_err(|error| error.to_string())
            .and_then(|path| Workspace::open(path).map_err(|error| error.to_string()));
        Self(workspace)
    }

    fn get(&self) -> Result<&Workspace, String> {
        self.0.as_ref().map_err(Clone::clone)
    }
}

#[tauri::command]
fn desktop_workspace_path(state: State<'_, WorkspaceState>) -> Result<String, String> {
    Ok(state.get()?.root.to_string_lossy().into_owned())
}

#[tauri::command]
async fn desktop_discard_generation(
    generation: String,
    state: State<'_, WorkspaceState>,
) -> Result<(), String> {
    let root = state.get()?.root.clone();
    tauri::async_runtime::spawn_blocking(move || workspace::discard_generation(&root, &generation))
        .await
        .map_err(|error| error.to_string())?
        .map_err(|error| error.to_string())
}

#[tauri::command]
async fn desktop_erase_workspace(
    state: State<'_, WorkspaceState>,
    host: State<'_, DesktopHost>,
) -> Result<(), String> {
    let root = state.get()?.root.clone();
    let host = host.inner().clone();
    tauri::async_runtime::spawn_blocking(move || {
        host.close_all();
        workspace::erase(&root)
    })
    .await
    .map_err(|error| error.to_string())?
    .map_err(|error| error.to_string())
}

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            let state = WorkspaceState::open(app);
            if let Ok(workspace) = state.get() {
                app.manage(DesktopHost::new(
                    app.handle(),
                    workspace.root.clone(),
                    &[MAIN_WINDOW],
                ));
            }
            app.manage(state);
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::rxdb_desktop_request,
            desktop_workspace_path,
            desktop_discard_generation,
            desktop_erase_workspace,
        ])
        .on_window_event(|window, event| {
            if matches!(event, tauri::WindowEvent::Destroyed) {
                if let Some(host) = window.try_state::<DesktopHost>() {
                    host.close_window(window.label());
                }
            }
        })
        .build(tauri::generate_context!())
        .expect("start Aiao Desktop")
        .run(|app, event| {
            if matches!(event, tauri::RunEvent::Exit) {
                if let Some(host) = app.try_state::<DesktopHost>() {
                    host.close_all();
                }
            }
        });
}
