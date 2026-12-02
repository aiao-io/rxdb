# Aiao Desktop 原生候选包

在仓库根目录使用 Node 26、pnpm、Rust 和对应操作系统的本机开发工具。Nx 先构建正式桌面网页，再把产物打入应用。使用生成的候选包运行桌面时无需 Node 或 pnpm。

```bash
pnpm nx run aiao-desktop-tauri:tauri-candidate
```

| 构建系统 | 内嵌引擎 | 候选产物 | 已验证架构 |
| --- | --- | --- | --- |
| macOS | 系统 WKWebView | `target/debug/bundle/macos/Aiao Desktop.app` | arm64 |
| Windows | 系统 WebView2 | `target/debug/bundle/nsis/` 中的安装包 | 待验收 |

产物路径相对 `src-tauri/`。设置 `CARGO_TARGET_DIR` 后，从该目录下的 `debug/bundle/` 取产物。打包日志给出最终路径。候选目标使用调试配置并跳过签名。可用 `tauri-package` 检查发布打包流程，macOS 生成 `.app` 和 `.dmg`，Windows 生成 NSIS 安装程序。发布矩阵、签名、公证与交付方式待评审。见 [未完成故事评审](../../requirements/plans/2026-12-01-unfinished-stories-review.md) 和 [安装版验收表](../../requirements/stories/platform/ADESK-US-010-tauri-install-and-launch.md)。

## 权限与本地数据

- 候选窗口从包内资源启动。天气、地图和远程应用等联网功能使用产品界面中的联网边界。
- 候选宿主的原生 IPC 权限列表为空。桌面数据目前由 WebView 按应用来源隔离保存，浏览器工作区使用自己的来源。
- macOS 候选采用 `tauri://localhost`。此来源的 WKWebView 缺少本机 Terminal 所需的 `SharedArrayBuffer`，已测的能力为 Finder 与 Dock 启动、新建目录和正常退出后读回。见 [macOS 候选包实测](../../requirements/evidence/2026-12-02/tauri-product-candidate.json)。
- 原生 SQLite、系统文件体目录与显式迁移由 [US-011](../../requirements/stories/platform/ADESK-US-011-tauri-local-workspace-migration.md) 验收。候选工作区只用于安装版验证。
