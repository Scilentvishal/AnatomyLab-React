/// AnatomyLab 3D Tauri 2 desktop entry point.
/// All 3D anatomy models, lessons, study lab and UI are bundled offline in `dist/`.
/// Local study records are persisted inside the application's WebView2 user-data directory.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("error while running AnatomyLab 3D desktop application");
}
