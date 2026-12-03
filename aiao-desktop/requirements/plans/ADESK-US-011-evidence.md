# ADESK-US-011 Tauri 本地工作区与显式迁移验收记录

[用户故事](../stories/platform/ADESK-US-011-tauri-local-workspace-migration.md)

2026-12-02 在 macOS 27.2.1 的系统 WKWebView 中，通过回环 HTTP 和 `tauri://localhost` 分别加载同一份正式网页。两个来源均在宿主进程重开后读回 Finder 文件夹，并检出 OPFS 中的桌面 SQLite 和文件体目录。[回环 HTTP 结果](../evidence/2026-12-02/native-wk-desktop.json) · [自定义协议结果](../evidence/2026-12-02/native-wk-desktop-custom-scheme.json)

磁盘工具通过 WebView 的下载代理将回环 HTTP 页面的备份保存到本机，全部 95 个归档条目的校验和匹配。自定义协议的备份导出被来源校验拒绝。[备份原始记录](../evidence/2026-12-02/native-wk-desktop-backup.json)

第二个回环地址通过系统 WebView 的文件选择回调选中归档。损坏包在确认前被拒绝，原工作区重开后保留。有效包显示源地址，确认恢复后读到归档中的目录，接收方原有目录消失。退出宿主后重开仍读到恢复的目录。Tauri 原生文件桥接、两端安装版迁移和中断恢复仍待验收。[原始记录](../evidence/2026-12-02/native-wk-desktop-restore.json)

同日的系统 WKWebView 在 `tauri://localhost` 导出了一份备份，清单记录该来源，数据库和每个文件体的校验和均匹配。随后从系统文件选择器导入浏览器归档，确认界面显示浏览器来源。恢复后旧目录被替换，退出并重开宿主仍能读回导入的目录。[自定义来源备份](../evidence/2026-12-02/native-wk-desktop-origin-restore.json)

此前仍用 WebView OPFS 存储的 macOS Tauri 调试包通过测试版原生桥写入 1,269,181 字节的归档。导出后新建第二个目录，再从归档恢复。工作区自动重载并读回原目录，第二个目录消失。退出应用包后重新启动仍能读回。 [Tauri 进程与归档校验结果](../evidence/2026-12-02/native-tauri-app-ipc-restore.json)

隔离 macOS arm64 候选包使用与正式包不同的应用标识。实际启动后，磁盘工具显示「安装版工作区」及系统应用数据路径，不显示浏览器持久化按钮；磁盘上的原生库 `PRAGMA quick_check` 返回 `ok`，有 41 张表，独立文件体目录有 94 个文件。Rust 6 项检查覆盖进程独占、重开读取活动指针及意图日志、元数据缺失时不打开默认库、只清理指定临时代际、抹除不碰已导出文件及拒绝符号链接。[隔离候选与磁盘检查](../evidence/2026-12-02/native-workspace-candidate.json)

2026-12-02 的 unsigned macOS 27.2.1 arm64 隔离 WKWebView 探针将 Chromium OPFS 工作区备份导入原生 SQLite 与文件体目录；新进程读到文件正文、Notes 和深色设置。`sqlite3 PRAGMA quick_check` 为 `ok`，已知文件体 SHA-256 匹配，旧目录未被原地覆盖。[探针正常导入与重开](../evidence/2026-12-02/native-workspace-roundtrip.json)

随后使用仓库打包目标生成的 macOS 隔离 `.app`，从系统 Open 面板选择同一浏览器备份，没有注入 `File` 对象。磁盘工具识别浏览器来源，确认导入后自动重载。使用 macOS 原生应用菜单退出后，启动新进程再次读到 Finder 正文、固定的 Notes 和深色设置。新旧代际数据库 `quick_check` 均为 `ok`，归档包含的 75 字节正文与新代际物理文件的 SHA-256 一致。[原生 Open 面板、退出重开与磁盘检查](../evidence/2026-12-02/native-workspace-open-panel.json)

隔离探针使用系统 Save 面板选择外部目标；保存归档的来源标记为 `tauri://localhost`，96 个数据体均独立校验通过。取消保存不报告成功；Rust 测试覆盖目标写入失败时保留旧文件并清理临时副本。[保存成功](../evidence/2026-12-02/native-workspace-export.json) · [归档校验](../evidence/2026-12-02/native-workspace-archive-checksums.json) · [保存取消](../evidence/2026-12-02/native-workspace-export-cancel.json)。同一归档随后由 Chromium 版读取，确认来源、文件正文、Notes 和设置。[跨端回读](../evidence/2026-12-02/native-browser-return.json)

另一次探针运行拒绝坏包和写入权限不足的导入。出现暂存库、活动指针尚未切换时强制终止进程，重启后仍读到原工作区；同轮下一次正常导入在提交阶段超时，成功导入仅由后续独立运行验证。[失败与中断探针](../evidence/2026-12-02/native-workspace-interrupted-probe.json)。另有启动权限拒绝实测：阻断界面显示系统错误与磁盘修复步骤，不提供抹除按钮，恢复权限后仍读到数据。[启动故障报告](../evidence/2026-12-02/native-workspace-no-access.json)

2026-12-03，隔离 macOS WKWebView 探针在 32 MiB HFS+ 临时卷仅余 901120 字节时确认导入。界面显示「存储空间不足。释放空间后重试。」，文件选择仍可用。退出后启动新进程，Finder 仍读到原工作区，原文件 SHA-256 相同，活动代际和待恢复记录未改变。释放空间后重试，活动指针切到导入代际，另启进程读回导入文件正文和深色设置。各阶段 SQLite `quick_check` 均为 `ok`，重试后待恢复记录为空。导入文件由探针注入，系统文件面板由上述独立试验覆盖。[卷剩余空间、存储快照和重开结果](../evidence/2026-12-03/native-workspace-import-disk-full.json)

同日系统 WKWebView 在确认前拒绝损坏、截断、非法路径、不支持的归档格式、不支持的数据版本和超限备份。有效备份可在确认前取消。每次操作后，SQLite 文件记录摘要、95 个文件体摘要、外观设置摘要与活动代际和待恢复记录均一致。重新启动读到原文件和浅色外观。[格式拒绝、取消和持久化摘要](../evidence/2026-12-03/native-workspace-import-rejections.json)

更新提示后用同样的合成备份重跑全部六类拒绝和取消。系统 WKWebView 的 `zh-CN` 界面针对损坏、版本不匹配和大小上限分别说明下一步。逐项快照一致，经系统重新启动探针后读到原文件和浅色外观。[中文提示与重开结果](../evidence/2026-12-03/native-workspace-import-localized.json)

正式签名和公证安装包、Windows 实机，以及 AC#5 的失败矩阵余项继续验收。
