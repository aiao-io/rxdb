use serde::{Deserialize, Serialize};
use std::sync::Mutex;
use tauri::{AppHandle, Emitter, EventTarget, Manager, State};

use crate::MAIN_WINDOW;

#[derive(Clone, Copy, Debug, Deserialize, PartialEq, Eq, Serialize)]
#[serde(rename_all = "kebab-case")]
pub(crate) enum ExitIntent {
    Quit,
    EraseWorkspace,
    RetainWorkspace,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
pub(crate) struct ExitRequest {
    id: u32,
    intent: ExitIntent,
}

#[derive(Default)]
pub(crate) struct ExitGate(Mutex<ExitState>);

#[derive(Default)]
struct ExitState {
    armed: bool,
    sequence: u32,
    pending: Option<ExitRequest>,
    approved: bool,
}

impl ExitState {
    fn request(&mut self, intent: ExitIntent) -> Option<ExitRequest> {
        if !self.armed || self.approved {
            return None;
        }
        if let Some(pending) = self.pending {
            return (intent == ExitIntent::Quit || pending.intent == intent).then_some(pending);
        }
        self.sequence += 1;
        let request = ExitRequest {
            id: self.sequence,
            intent,
        };
        self.pending = Some(request);
        Some(request)
    }

    fn resolve(&mut self, request: u32, approved: bool) -> Result<(), &'static str> {
        if self.pending.map(|pending| pending.id) != Some(request) {
            return Err("The native exit request is no longer pending");
        }
        self.pending = None;
        self.approved = approved;
        Ok(())
    }
}

impl ExitGate {
    pub(crate) fn arm(&self) -> Option<ExitRequest> {
        let mut state = self.0.lock().unwrap();
        state.armed = true;
        state.pending
    }
}

#[tauri::command]
pub(crate) fn desktop_request_exit(
    intent: ExitIntent,
    app: AppHandle,
    gate: State<'_, ExitGate>,
) -> Result<(), String> {
    if intent == ExitIntent::Quit {
        app.exit(0);
        return Ok(());
    }
    let request = gate.0.lock().unwrap().request(intent).ok_or_else(|| {
        "The desktop is not ready or another exit request is already open".to_owned()
    })?;
    emit_request(&app, request).map_err(|error| error.to_string())
}

#[tauri::command]
pub(crate) fn desktop_exit_pending(gate: State<'_, ExitGate>) -> Option<ExitRequest> {
    gate.arm()
}

#[tauri::command]
pub(crate) fn desktop_resolve_exit(
    request: u32,
    approved: bool,
    app: AppHandle,
    gate: State<'_, ExitGate>,
) -> Result<(), &'static str> {
    gate.0.lock().unwrap().resolve(request, approved)?;
    if approved {
        app.exit(0);
    }
    Ok(())
}

pub(crate) fn protect(app: &AppHandle, prevent: impl FnOnce()) {
    let Some(gate) = app.try_state::<ExitGate>() else {
        return;
    };
    let Some(request) = gate.0.lock().unwrap().request(ExitIntent::Quit) else {
        return;
    };
    prevent();
    if let Err(error) = emit_request(app, request) {
        eprintln!("Cannot deliver native exit request: {error}");
    }
}

fn emit_request(app: &AppHandle, request: ExitRequest) -> tauri::Result<()> {
    app.emit_to(
        EventTarget::webview_window(MAIN_WINDOW),
        "desktop-exit-requested",
        request,
    )
}

#[cfg(target_os = "macos")]
pub(crate) const QUIT_ITEM: &str = "desktop-quit";

#[cfg(target_os = "macos")]
pub(crate) fn mac_menu(app: &AppHandle) -> tauri::Result<tauri::menu::Menu<tauri::Wry>> {
    use tauri::menu::{Menu, MenuItem, MenuItemKind};

    let menu = Menu::default(app)?;
    let items = menu.items()?;
    let app_menu = items
        .first()
        .and_then(MenuItemKind::as_submenu)
        .expect("Tauri's macOS menu starts with the application menu");
    let quit = app_menu
        .items()?
        .pop()
        .expect("Tauri's application menu ends with Quit");
    let title = quit.as_predefined_menuitem_unchecked().text()?;
    // AppKit 的内建 Quit 直接 terminate，不会先发出 Tauri ExitRequested。
    app_menu.remove(&quit)?;
    app_menu.append(&MenuItem::with_id(
        app,
        QUIT_ITEM,
        title,
        true,
        Some("CmdOrCtrl+Q"),
    )?)?;
    Ok(menu)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn accepts_early_exit_before_the_app_can_edit_and_replays_pending_after_listen() {
        let gate = ExitGate::default();
        assert_eq!(gate.0.lock().unwrap().request(ExitIntent::Quit), None);
        assert_eq!(
            gate.0.lock().unwrap().request(ExitIntent::EraseWorkspace),
            None
        );
        assert_eq!(gate.arm(), None);
        let request = ExitRequest {
            id: 1,
            intent: ExitIntent::Quit,
        };
        assert_eq!(
            gate.0.lock().unwrap().request(ExitIntent::Quit),
            Some(request)
        );
        assert_eq!(gate.arm(), Some(request));
        assert_eq!(
            gate.0.lock().unwrap().request(ExitIntent::Quit),
            Some(request)
        );
    }

    #[test]
    fn only_a_current_approval_releases_the_native_exit() {
        let mut state = ExitState {
            armed: true,
            ..ExitState::default()
        };
        let first = state.request(ExitIntent::Quit).unwrap();
        assert!(state.resolve(first.id, false).is_ok());
        assert!(state.resolve(first.id, true).is_err());
        let second = state.request(ExitIntent::Quit).unwrap();
        assert_ne!(first.id, second.id);
        assert!(state.resolve(first.id, true).is_err());
        assert_eq!(state.request(ExitIntent::Quit), Some(second));
        assert!(state.resolve(second.id, true).is_ok());
        assert_eq!(state.request(ExitIntent::Quit), None);
    }

    #[test]
    fn an_erase_choice_cannot_replace_an_ordinary_exit_request() {
        let mut state = ExitState {
            armed: true,
            ..ExitState::default()
        };
        let keep = state.request(ExitIntent::Quit).unwrap();
        assert_eq!(state.request(ExitIntent::EraseWorkspace), None);
        assert_eq!(state.pending, Some(keep));
        assert!(state.resolve(keep.id, false).is_ok());

        let erase = state.request(ExitIntent::EraseWorkspace).unwrap();
        assert_eq!(erase.intent, ExitIntent::EraseWorkspace);
        assert_eq!(state.request(ExitIntent::Quit), Some(erase));
        assert_eq!(
            serde_json::to_value(erase).unwrap(),
            serde_json::json!({ "id": erase.id, "intent": "erase-workspace" })
        );
        assert!(state.resolve(erase.id, false).is_ok());
        assert_eq!(
            state.request(ExitIntent::Quit).unwrap().intent,
            ExitIntent::Quit
        );
        let keep = state.request(ExitIntent::Quit).unwrap();
        assert!(state.resolve(keep.id, false).is_ok());
        let retained = state.request(ExitIntent::RetainWorkspace).unwrap();
        assert_eq!(state.request(ExitIntent::EraseWorkspace), None);
        assert_eq!(state.request(ExitIntent::Quit), Some(retained));
    }
}
