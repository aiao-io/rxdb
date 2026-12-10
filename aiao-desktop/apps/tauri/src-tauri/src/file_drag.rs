use base64::prelude::*;
use std::path::PathBuf;
use std::sync::{mpsc, Mutex};
use tauri::{Manager, WebviewWindow};
use tempfile::TempDir;

struct StagedFile {
    _directory: TempDir,
    path: PathBuf,
}

#[derive(Default)]
pub struct FileDragState(Mutex<DragFiles>);

#[derive(Default)]
struct DragFiles {
    active: Option<StagedFile>,
    dropped: Vec<StagedFile>,
}

/// 已成功拖出的文件最多保留的份数：目标应用可能事后才读取，但临时盘占用不能随拖出次数无界增长。
const MAX_DROPPED_FILES: usize = 4;

impl FileDragState {
    /// 占用拖出会话；上一次会话未结束或左键已松开时拒绝，由调用方把原因报告给前端。
    fn begin(&self, file: StagedFile, button_pressed: bool) -> Result<(), String> {
        let mut files = self.0.lock().unwrap();
        if files.active.is_some() {
            return Err("Another file drag is still in progress.".into());
        }
        if !button_pressed {
            return Err("The mouse button was released before the file drag could start.".into());
        }
        files.active = Some(file);
        Ok(())
    }

    fn complete(&self, dropped: bool) {
        let mut files = self.0.lock().unwrap();
        if let (Some(file), true) = (files.active.take(), dropped) {
            files.dropped.push(file);
            if files.dropped.len() > MAX_DROPPED_FILES {
                files.dropped.remove(0);
            }
        }
    }

    pub fn clear(&self) {
        *self.0.lock().unwrap() = DragFiles::default();
    }
}

fn valid_name(name: &str, windows: bool) -> bool {
    if name.trim().is_empty()
        || name == "."
        || name == ".."
        || name.contains(['/', '\\'])
        || name.chars().any(char::is_control)
    {
        return false;
    }
    if !windows {
        return true;
    }
    let stem = name
        .split('.')
        .next()
        .unwrap_or_default()
        .trim_end()
        .to_ascii_uppercase();
    let reserved = matches!(
        stem.as_str(),
        "CON" | "PRN" | "AUX" | "NUL" | "CONIN$" | "CONOUT$"
    ) || ["COM", "LPT"].iter().any(|prefix| {
        stem.strip_prefix(prefix).is_some_and(|suffix| {
            matches!(
                suffix,
                "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "¹" | "²" | "³"
            )
        })
    });
    !reserved && !name.ends_with([' ', '.']) && !name.contains([':', '<', '>', '"', '|', '?', '*'])
}

fn stage_file(name: &str, bytes: &[u8]) -> Result<StagedFile, String> {
    if !valid_name(name, cfg!(windows)) {
        return Err("This filename cannot be used on the host filesystem.".into());
    }
    let directory = tempfile::Builder::new()
        .prefix("aiao-desktop-drag-")
        .tempdir()
        .map_err(|error| error.to_string())?;
    let path = directory.path().join(name);
    std::fs::write(&path, bytes).map_err(|error| error.to_string())?;
    Ok(StagedFile {
        _directory: directory,
        path,
    })
}

fn outside_window(
    point: tauri::PhysicalPosition<f64>,
    origin: tauri::PhysicalPosition<i32>,
    size: tauri::PhysicalSize<u32>,
) -> bool {
    let (left, top) = (f64::from(origin.x), f64::from(origin.y));
    point.x < left
        || point.y < top
        || point.x >= left + f64::from(size.width)
        || point.y >= top + f64::from(size.height)
}

#[cfg(any(target_os = "macos", windows))]
fn wait_for_outside(window: &WebviewWindow) -> tauri::Result<bool> {
    let (origin, size) = (window.outer_position()?, window.outer_size()?);
    while left_button_pressed() {
        if outside_window(window.cursor_position()?, origin, size) {
            return Ok(true);
        }
        std::thread::sleep(std::time::Duration::from_millis(12));
    }
    Ok(false)
}

#[cfg(not(any(target_os = "macos", windows)))]
fn wait_for_outside(_: &WebviewWindow) -> tauri::Result<bool> {
    Ok(false)
}

#[tauri::command]
pub async fn desktop_wait_for_file_drag(window: WebviewWindow) -> Result<bool, String> {
    tauri::async_runtime::spawn_blocking(move || {
        wait_for_outside(&window).map_err(|error| error.to_string())
    })
    .await
    .map_err(|error| error.to_string())?
}

#[cfg(target_os = "macos")]
fn left_button_pressed() -> bool {
    objc2_app_kit::NSEvent::pressedMouseButtons() & 1 != 0
}

#[cfg(windows)]
fn left_button_pressed() -> bool {
    use windows_sys::Win32::UI::Input::KeyboardAndMouse::{GetAsyncKeyState, VK_LBUTTON};
    (unsafe { GetAsyncKeyState(i32::from(VK_LBUTTON)) }) < 0
}

#[cfg(any(target_os = "macos", windows))]
fn start_drag(window: WebviewWindow, file: StagedFile) -> Result<(), String> {
    let state = window.state::<FileDragState>();
    let item = drag::DragItem::Files(vec![file.path.clone()]);
    let image = drag::Image::Raw(include_bytes!("../icons/32x32.png").to_vec());
    state.begin(file, left_button_pressed())?;
    let app = window.app_handle().clone();
    let started = drag::start_drag(
        &window,
        item,
        image,
        move |result, _| {
            app.state::<FileDragState>()
                .complete(matches!(result, drag::DragResult::Dropped));
        },
        drag::Options {
            mode: drag::DragMode::Copy,
            ..Default::default()
        },
    );
    if let Err(error) = started {
        state.complete(false);
        return Err(error.to_string());
    }
    Ok(())
}

#[cfg(not(any(target_os = "macos", windows)))]
fn start_drag(_: WebviewWindow, _: StagedFile) -> Result<(), String> {
    Err("Native file drag is supported on macOS and Windows".into())
}

#[tauri::command]
pub async fn desktop_drag_file(
    window: WebviewWindow,
    name: String,
    data: String,
) -> Result<(), String> {
    tauri::async_runtime::spawn_blocking(move || {
        let bytes = BASE64_STANDARD
            .decode(data)
            .map_err(|error| error.to_string())?;
        let staged = stage_file(&name, &bytes)?;
        let (sender, receiver) = mpsc::channel();
        window
            .clone()
            .run_on_main_thread(move || {
                let _ = sender.send(start_drag(window, staged));
            })
            .map_err(|error| error.to_string())?;
        receiver.recv().map_err(|error| error.to_string())?
    })
    .await
    .map_err(|error| error.to_string())?
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_crossing_the_outer_window_boundary_is_outside() {
        let position = tauri::PhysicalPosition::new(-300, 80);
        let size = tauri::PhysicalSize::new(640, 470);
        for (x, y, outside) in [
            (-301.0, 100.0, true),
            (-300.0, 80.0, false),
            (339.0, 549.0, false),
            (340.0, 180.0, true),
            (15.0, 550.0, true),
            (15.0, 79.0, true),
        ] {
            assert_eq!(
                outside_window(tauri::PhysicalPosition::new(x, y), position, size),
                outside
            );
        }
    }

    #[test]
    fn stages_exact_file_bytes_and_name_without_collisions() {
        let mp3 = [b'I', b'D', b'3', 0, 255];
        let first = stage_file("例子.mp3", &mp3).unwrap();
        let second = stage_file("例子.mp3", &[]).unwrap();
        assert_eq!(first.path.file_name().unwrap(), "例子.mp3");
        assert_ne!(first.path, second.path);
        assert_eq!(std::fs::read(&first.path).unwrap(), mp3);
        assert!(std::fs::read(&second.path).unwrap().is_empty());
    }

    #[test]
    fn rejects_paths_and_windows_device_names() {
        for name in ["", ".", "..", "../a", "a/b", "a\\b", "/a", "a\0b"] {
            assert!(!valid_name(name, false), "{name:?}");
        }
        for name in [
            "C:track.mp3",
            "a.txt:secret",
            "NUL.txt",
            "COM¹.txt",
            "LPT1 .mp3",
            "x. ",
            "x.",
        ] {
            assert!(!valid_name(name, true), "{name:?}");
        }
        assert!(valid_name("歌 曲.mp3", true));
    }

    #[test]
    fn keeps_successful_drop_readable_and_cleans_cancelled_and_completed_files() {
        let state = FileDragState::default();
        for dropped in [false, true] {
            let file = stage_file("file.mp3", b"bytes").unwrap();
            let path = file.path.clone();
            state.0.lock().unwrap().active = Some(file);
            state.complete(dropped);
            assert_eq!(path.exists(), dropped);
            state.clear();
            assert!(!path.exists());
        }
    }

    #[test]
    fn refuses_to_begin_when_busy_or_button_released_instead_of_silently_succeeding() {
        let state = FileDragState::default();
        let file = || stage_file("file.mp3", b"bytes").unwrap();
        assert!(state.begin(file(), false).is_err());
        assert!(state.0.lock().unwrap().active.is_none());
        assert!(state.begin(file(), true).is_ok());
        assert!(state.begin(file(), true).is_err());
    }

    #[test]
    fn keeps_only_the_most_recent_dropped_files() {
        let state = FileDragState::default();
        let mut paths = Vec::new();
        for _ in 0..=MAX_DROPPED_FILES {
            let file = stage_file("file.mp3", b"bytes").unwrap();
            paths.push(file.path.clone());
            state.begin(file, true).unwrap();
            state.complete(true);
        }
        assert!(!paths[0].exists());
        assert!(paths[1..].iter().all(|path| path.exists()));
        assert_eq!(state.0.lock().unwrap().dropped.len(), MAX_DROPPED_FILES);
    }
}
