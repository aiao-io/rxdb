# ADESK-US-012 Tauri 升级、卸载与故障恢复验收记录

[用户故事](../stories/platform/ADESK-US-012-tauri-update-and-uninstall.md)

2026-12-02 用 bundle ID 相同的 `0.1.1` 调试应用包替换 `0.1.0`。新版原生进程打开原 SQLite 文件，在 Finder 读回旧版创建并从备份恢复的目录，页面错误为零。安装器升级流程、schema 迁移失败恢复和卸载选项待验收。 [应用包版本和重开结果](../evidence/2026-12-02/native-tauri-app-upgrade.json)

2026-12-03 在 macOS 隔离候选里测试编辑区的 `⌘Q`。重复按键只显示一次保存提示，取消后可继续编辑，保存退出后重开自动恢复原文档与正文。系统窗口菜单的关闭命令也触发保存，退出后 SQLite 检查通过，磁盘文件和布局记录与保存结果一致。上一候选另有系统应用菜单退出后保存与重开的证据。升级发起的退出协商、Windows 与签名安装包继续验收。[退出恢复记录](../evidence/2026-12-03/native-exit-recovery.json)

复验可用 `pnpm nx run aiao-desktop-tauri:tauri-candidate -- --isolated`。打开 TextEdit，输入测试文字后从编辑区按 `⌘Q` 两次。取消提示并确认可以继续输入，再从编辑区发起退出，保存为新文件并检查进程退出。重开候选并登录，核对自动恢复的文档名和正文。使用原生「Window → Close Window」重复步骤，退出后用 SQLite `PRAGMA quick_check` 和文件校验确认写入完成。

同日在 macOS `0.1.1` 隔离候选注入 SQLite 事务错误。失败时保留原工作区并显示 schema 版本及恢复建议。移除夹具错误并加入模拟中断日志后重启，候选清理临时代际，复制旧库和文件体，通过校验后切换。两次启动均恢复保存的窗口与正文，所有库均通过 `PRAGMA quick_check`。签名安装器升级与 Windows 继续验收。[迁移失败和重试证据](../evidence/2026-12-03/native-workspace-schema-upgrade.json)

另一次用同一版隔离候选迁移工作区副本。探针观察到临时库出现后发送 `SIGKILL`。重启清除中断留下的临时代际并完成迁移，原库 SHA-256 始终一致，新旧库均通过 `PRAGMA quick_check`。[迁移中实际杀进程](../evidence/2026-12-03/native-workspace-upgrade-interrupted.json)

在临时的 macOS 安装位置移出隔离 `.app`，再装回同一版本。移除期间及装回后，工作区登记、活动库和测试文件体的 SHA-256 一致。重装的候选登录后读回原文档。Windows 的安装及卸载退出检查通过 NSIS 编译。仍需验收明确选择保留或删除数据、显式恢复入口、签名安装包及 Windows 实机。[重装恢复与安装脚本记录](../evidence/2026-12-03/native-uninstall-reinstall.json)

安装版的磁盘工具新增「卸载准备」。默认聚焦「保留工作区并退出」，也可单独选择「删除工作区并退出」。macOS 隔离候选中，先选择保留，再取消文稿存储提示，文稿可以继续编辑。再次选择保留并存储后，应用退出。SQLite 检查通过，外部备份摘要一致，重开读回存储的正文。删除范围由宿主临时工作区测试验证。删除选项的安装版端到端验证与 Windows 验收继续进行。[卸载选项和重开证据](../evidence/2026-12-03/native-uninstall-choice.json)

在新一轮 macOS 隔离候选中，「保留工作区并退出」登记了待恢复工作区。将临时安装目录中的 `.app` 移走并装回，期间登记库、活动库、文件体和外部备份摘要一致。应用启动后显示「打开保留的工作区」。退出再开仍显示该入口。确认后从聚焦搜索找到原文稿，打开并读回正文，SQLite 检查通过。[重装并显式恢复记录](../evidence/2026-12-03/native-retained-workspace-recovery.json)

安装版磁盘工具新增「检查更新」。发布源和公钥由打包环境配置。界面展示当前、目标版本及来源，宿主校验安装包签名和签名绑定的版本，保存后显示 SHA-256。用户可调用已有的文稿存储和退出协商，再手动打开安装包。macOS 磁盘映像中的隔离候选已实测面板，无发布源时显示当前版本。Rust 测试验证真实签名并拒绝篡改或版本不符的包。官方发布源下载和安装版原地升级待验收。[测试结果](../evidence/2026-12-03/native-manual-update.json)

AC#5–6 在 macOS arm64 隔离安装包实测。删除选项关闭原生应用、清除测试 SQLite 和文件体，外部备份摘要一致。从只读 DMG 重装至同一临时位置后，新桌面可用，旧文稿与待恢复登记均为空。签名发布版与 Windows 的安装生命周期继续验收。[删除和重装记录](../evidence/2026-12-03/native-installed-erase-reinstall.json)

2026-12-03 生成了包含退出检查的 Windows x64 NSIS 调试安装器。已检查安装器归档和应用的 PE 架构。Windows 安装、卸载及签名升级仍需设备验收。[安装器与内嵌应用](../evidence/2026-12-03/windows-x64-nsis-candidate.json)
