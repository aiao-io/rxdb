# ADESK-US-010 Tauri 安装版与首次启动验收记录

[用户故事](../stories/platform/ADESK-US-010-tauri-install-and-launch.md)

2026-12-02 在 macOS 27.2.1 的系统 WKWebView 中，通过回环 HTTP 和 `tauri://localhost` 分别加载同一份正式网页。两个来源都能在 Finder 新建文件夹并改名，退出宿主后重开能够读回。自定义协议缺少终端所需的 `SharedArrayBuffer`。安装包、签名与 macOS / Windows 安装冒烟待验收。[回环 HTTP 结果](../evidence/2026-12-02/native-wk-desktop.json) · [自定义协议结果](../evidence/2026-12-02/native-wk-desktop-custom-scheme.json)

同日将上述正式构建打入 Tauri 调试 `.app`，从应用包启动两次。首次启动在 Finder 创建 `Native Tauri Probe`，第二次进程启动后读回，两个进程均以 0 退出。实测 Tauri 2.12.5、CLI 2.12.6、macOS arm64。正式签名、公证和 Windows 实机安装继续验收。[Tauri 应用包实测](../evidence/2026-12-02/native-tauri-app-launch.json)

仓库的 `aiao-desktop-tauri:tauri-candidate` 已生成 macOS arm64 `.app`。从包启动后在 Finder 新建文件夹，退出后重开并从 Dock 打开 Finder，文件夹仍可读。记录含包标识、版本和二进制摘要。正式签名、离线与中断恢复和 Windows 真实设备验收仍缺。见 [仓库候选包实测](../evidence/2026-12-02/tauri-product-candidate.json) 和 [构建与权限说明](../../apps/tauri/README.md)。

随后在 macOS 系统应用菜单退出使用原生 SQLite 的隔离候选。启动新进程并把窗口切到前台后，仍读到导入的 Finder 正文、Notes 与深色设置。本轮不是安装向导或离线启动验收。[真实选包与退出重开](../evidence/2026-12-02/native-workspace-open-panel.json)

安装版的样式策略曾使菜单标题堆叠、TextEdit 保存栏样式失效。将宿主的样式 nonce 传给 Angular，单独处理模板样式属性，脚本策略保持不变。修复后 Chromium 与 WebKit 的 `native-csp` 回归通过；重打的 macOS 隔离候选实机看到菜单横排、Finder 在 Dock 自动隐藏时贴底、TextEdit 保存栏正常。[定向回归与产物摘要](../evidence/2026-12-02/native-csp-regression.json)

2026-12-03 将 macOS arm64 隔离候选打入只读磁盘映像，挂载后复制到临时安装位置。复制前后的二进制摘要一致。应用从空测试目录首次启动，进入原生窗口和本地桌面；从磁盘工具检查版本 `0.1.0`、查看卸载选项并正常退出。退出后 SQLite 副本的 `PRAGMA quick_check` 通过。同一磁盘映像用一次性发布测试密钥绑定版本，生成安装清单和更新清单。发布签名、公证、实际离线和 Windows 实机继续验收。[候选映像、首次启动与完整性记录](../evidence/2026-12-03/native-manual-update.json)

同一安装候选在 macOS `sandbox-exec` 的主进程禁网配置下，从空工作区创建了 184 条文件记录、94 个文件体和一条磁盘完成标记。SQLite 副本通过 `PRAGMA quick_check`。独立的回环对照确认同一配置阻断 `curl` 建连。[禁网初始化实测](../evidence/2026-12-03/native-network-denied-init.json)

系统 WKWebView 禁网复验同时观察回环监听器和界面。正常启动时监听器收到请求，启用宿主禁网配置后监听器收到零条请求。禁网时 Dock 和 Finder 可用，TextEdit 打开本地示例文稿，SQLite `quick_check` 为 `ok`。探针使用隔离应用标识和空工作区。整机断网、签名发行包及 Windows 继续验收。[回环对照与原生界面](../evidence/2026-12-03/native-network-denied-ui.json)

AC#5 在 macOS arm64 隔离安装版实测。空工作区初始化期间发送 `SIGKILL`，SQLite 可读，磁盘初始化标记尚未写入。重开同一安装包后，Finder 初始目录可用，磁盘标记仅一行，SQLite 检查通过。安装文件替换中断与 Windows 实机仍待验收。[重试步骤和原始结果](../evidence/2026-12-03/native-first-start-interrupted.json)

从只读候选映像向临时安装目录暂存应用包，复制约 8 MiB 时向传输进程发送 `SIGKILL`。既有候选包和独立工作区的文件摘要一致。重试复制得到完整包，工作区文档仍可读，SQLite 检查通过。发布包在系统安装界面中的替换流程继续验收。[暂存中断实测](../evidence/2026-12-03/native-install-staging-interrupted.json)

2026-12-03 在 macOS arm64 通过 `cargo-xwin` 构建了 Windows x64 NSIS 调试候选。安装器为 99,980,394 字节，能提取出 x64 应用。`tauri-candidate -- --windows-x64` 又生成了可独立安装的工作区测试包。待补正式发布签名、Windows 安装、离线启动和中断重试。[安装器路径与摘要](../evidence/2026-12-03/windows-x64-nsis-candidate.json)
