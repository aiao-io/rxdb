# ADESK-US-011 Tauri 本地工作区与显式迁移验收记录

[用户故事](../stories/platform/ADESK-US-011-tauri-local-workspace-migration.md)

2026-12-02 迁移到原生存储前，在 macOS 27.2.1 的系统 WKWebView 中，通过回环 HTTP 和 `tauri://localhost` 分别加载同一份正式网页。两个来源均在宿主进程重开后读回 Finder 文件夹，并检出 OPFS 中的桌面 SQLite 和文件体目录。[回环 HTTP 结果](../evidence/2026-12-02/native-wk-desktop.json) · [自定义协议结果](../evidence/2026-12-02/native-wk-desktop-custom-scheme.json)

磁盘工具通过 WebView 的下载代理将回环 HTTP 页面的备份保存到本机，全部 95 个归档条目的校验和匹配。自定义协议的备份导出被来源校验拒绝。[备份原始记录](../evidence/2026-12-02/native-wk-desktop-backup.json)

第二个回环地址通过系统 WebView 的文件选择回调选中归档。损坏包在确认前被拒绝，原工作区重开后保留。有效包显示源地址，确认恢复后读到归档中的目录，接收方原有目录消失。退出宿主后重开仍读到恢复的目录。Tauri 原生文件桥接、两端安装版迁移和中断恢复仍待验收。[原始记录](../evidence/2026-12-02/native-wk-desktop-restore.json)

同日的系统 WKWebView 在 `tauri://localhost` 导出了一份备份，清单记录该来源，数据库和每个文件体的校验和均匹配。随后从系统文件选择器导入浏览器归档，确认界面显示浏览器来源。恢复后旧目录被替换，退出并重开宿主仍能读回导入的目录。[自定义来源备份](../evidence/2026-12-02/native-wk-desktop-origin-restore.json)

2026-12-06 在当前构建复验：独立 WKWebView 没有安装壳 IPC，`tauri://localhost` 会阻断访问，不创建浏览器 SQLite、文件体或活动代际指针；同一份网页在回环 HTTP 仍完成文件读写和备份恢复。独立探针不计原生安装版迁移。[逐项结果](../evidence/2026-12-06/native-wkwebview-no-tauri-host.json)

此前仍用 WebView OPFS 存储的 macOS Tauri 调试包通过测试版原生桥写入 1,269,181 字节的归档。导出后新建第二个目录，再从归档恢复。工作区自动重载并读回原目录，第二个目录消失。退出应用包后重新启动仍能读回。 [Tauri 进程与归档校验结果](../evidence/2026-12-02/native-tauri-app-ipc-restore.json)

隔离 macOS arm64 候选包使用与正式包不同的应用标识。实际启动后，磁盘工具显示「安装版工作区」及系统应用数据路径，不显示浏览器持久化按钮；磁盘上的原生库 `PRAGMA quick_check` 返回 `ok`，有 41 张表，独立文件体目录有 94 个文件。Rust 6 项检查覆盖进程独占、重开读取活动指针及意图日志、元数据缺失时不打开默认库、只清理指定临时代际、抹除不碰已导出文件及拒绝符号链接。[隔离候选与磁盘检查](../evidence/2026-12-02/native-workspace-candidate.json)

2026-12-02 的 unsigned macOS 27.2.1 arm64 隔离 WKWebView 探针将 Chromium OPFS 工作区备份导入原生 SQLite 与文件体目录；新进程读到文件正文、Notes 和深色设置。`sqlite3 PRAGMA quick_check` 为 `ok`，已知文件体 SHA-256 匹配，旧目录未被原地覆盖。[探针正常导入与重开](../evidence/2026-12-02/native-workspace-roundtrip.json)

随后使用仓库打包目标生成的 macOS 隔离 `.app`，从系统 Open 面板选择同一浏览器备份，没有注入 `File` 对象。磁盘工具识别浏览器来源，确认导入后自动重载。使用 macOS 原生应用菜单退出后，启动新进程再次读到 Finder 正文、固定的 Notes 和深色设置。新旧代际数据库 `quick_check` 均为 `ok`，归档包含的 75 字节正文与新代际物理文件的 SHA-256 一致。[原生 Open 面板、退出重开与磁盘检查](../evidence/2026-12-02/native-workspace-open-panel.json)

隔离探针使用系统 Save 面板选择外部目标；保存归档的来源标记为 `tauri://localhost`，96 个数据体均独立校验通过。取消保存不报告成功；Rust 测试覆盖目标写入失败时保留旧文件并清理临时副本。[保存成功](../evidence/2026-12-02/native-workspace-export.json) · [归档校验](../evidence/2026-12-02/native-workspace-archive-checksums.json) · [保存取消](../evidence/2026-12-02/native-workspace-export-cancel.json)。同一归档随后由 Chromium 版读取，确认来源、文件正文、Notes 和设置。[跨端回读](../evidence/2026-12-02/native-browser-return.json)

另一次探针运行拒绝坏包和写入权限不足的导入。出现暂存库、活动指针尚未切换时强制终止进程，重启后仍读到原工作区；同轮下一次正常导入在提交阶段超时，成功导入仅由后续独立运行验证。[失败与中断探针](../evidence/2026-12-02/native-workspace-interrupted-probe.json)。另有启动权限拒绝实测：阻断界面显示系统错误与磁盘修复步骤，不提供抹除按钮，恢复权限后仍读到数据。[启动故障报告](../evidence/2026-12-02/native-workspace-no-access.json)

2026-12-03，隔离 macOS WKWebView 探针在 32 MiB HFS+ 临时卷仅余 901120 字节时确认导入。界面显示「存储空间不足。释放空间后重试。」，文件选择仍可用。退出后启动新进程，Finder 仍读到原工作区，原文件 SHA-256 相同，活动代际和待恢复记录未改变。释放空间后重试，活动指针切到导入代际，另启进程读回导入文件正文和深色设置。各阶段 SQLite `quick_check` 均为 `ok`，重试后待恢复记录为空。导入文件由探针注入，系统文件面板由上述独立试验覆盖。[卷剩余空间、存储快照和重开结果](../evidence/2026-12-03/native-workspace-import-disk-full.json)

同日系统 WKWebView 在确认前拒绝损坏、截断、非法路径、不支持的归档格式、不支持的数据版本和超限备份。有效备份可在确认前取消。每次操作后，SQLite 文件记录摘要、95 个文件体摘要、外观设置摘要与活动代际和待恢复记录均一致。重新启动读到原文件和浅色外观。[格式拒绝、取消和持久化摘要](../evidence/2026-12-03/native-workspace-import-rejections.json)

更新提示后用同样的合成备份重跑全部六类拒绝和取消。系统 WKWebView 的 `zh-CN` 界面针对损坏、版本不匹配和大小上限分别说明下一步。逐项快照一致，经系统重新启动探针后读到原文件和浅色外观。[中文提示与重开结果](../evidence/2026-12-03/native-workspace-import-localized.json)

此处之后补齐了 macOS 隔离候选 AC#5 的故障路径。正式签名和公证安装包及 Windows 实机仍待验收。

2026-12-05 AC#6 补用当前 macOS 隔离安装候选验证。临时工作区权限撤销后，原生窗口显示 `Permission denied` 和恢复建议，没有抹除入口。恢复权限并退出重开后能进入启动登录界面，文件记录与文件体摘要未变，SQLite 活动库和登记库均通过检查。未将重开视为同一进程内重新载入，也不代替 Windows 实机。[候选原生窗口与摘要](../evidence/2026-12-05/macos-workspace-faults.json)

同日补验 AC#6 的同进程恢复。打开失败不再缓存到进程退出；还原目录权限后按「重新载入」，新包回到登录页并可进入 Finder，原工作区的数据库与文件体摘要一致。第一次打开失败不回退到浏览器存储，也不展示抹除入口。[实际点击与数据校验](../evidence/2026-12-05/macos-workspace-reload.json)

同日补验 AC#5：在 macOS 隔离候选的系统 Open 面板选择浏览器备份，确认前使独立 64 MiB 测试卷仅剩 512,000 字节。导入明确提示空间不足，活动指针、184 条文件记录、94 个文件体和暂存目录不变。释放空间后在同一进程用同一份备份重试，桌面自动重载。正常退出后新进程在 TextEdit 读回 75 字节文稿；旧库和文件体保留，SQLite 检查通过。这次补的是候选包低空间后原地重试，不替代故障后重开旧库、写入权限拒绝、导入中断或 Windows 验收。[候选包操作与持久化摘要](../evidence/2026-12-05/macos-workspace-import-retry.json)

同日补验 AC#5 的写权限拒绝。macOS 隔离候选通过系统文件面板选包，确认前将测试卷文件体目录改为只读。旧包显示英文系统错误；新版提示检查安装版数据目录权限，且可以重试。失败未切换活动库，184 条文件记录、94 个文件体与暂存目录不变。恢复写权限后原地重试，正常退出并在新进程读到导入文稿，新旧数据库检查通过。不代替导入途中强制终止或 Windows 设备验收。[旧包与修复版实测](../evidence/2026-12-05/macos-workspace-import-permission.json)

同日补验 AC#5 的实际导入中断：macOS 隔离候选从系统 Open 面板选包，暂存库和文件体已落盘、待恢复记录已写入，但尚未切换活动指针时强制终止进程。重开自动清理被中断的代际，原 184 条文件记录与 94 个文件体摘要不变。再次用系统面板选同一份备份，重试成功；正常退出再重开，TextEdit 读回文稿，75 字节及 SHA-256 一致，原库仍保留。此项不代替 Windows 或正式发布包验收。[中断点、磁盘快照与重开记录](../evidence/2026-12-05/macos-workspace-import-interrupted.json)

同日补验 AC#3：macOS Tauri 候选经系统 Open 面板分别选取截断、非法路径、超 256 MiB 一个字节和数据版本不兼容的备份，均有可操作错误提示且未显示恢复确认。有效的同源备份对照能显示其浏览器来源、版本与确认；本轮在写入前取消。原工作区在拒绝后及正常退出重开后均可在 TextEdit 读回测试正文，活动指针、业务数据、文件体、外观设置及 SQLite 快检一致。系统窗口与磁盘结果只覆盖 macOS。[四种拒绝路径和有效对照](../evidence/2026-12-05/macos-invalid-backup-native-panel.json)

2026-12-05 补验 AC#4：同一台 Mac 上，有界面的 Chromium 与隔离 Tauri 候选同时运行。浏览器的桌面保存独立文稿并保持深色，安装版 TextEdit 另存另一篇文稿并切换浅色。Chromium 在安装版写入后及重开后均读回自身正文，未见安装版新旧文稿；安装版重开读回自己的文稿和浅色外观，原有文稿摘要不变，原生数据库内没有浏览器文稿。两端磁盘工具显示不同存储范围；原生 SQLite 活动库和登记库快检通过。此项未导入或导出数据，只覆盖 macOS 候选；Windows 同项仍待实机验收。[双向隔离和文件体摘要](../evidence/2026-12-05/macos-browser-workspace-isolation.json)

2026-12-05 用当前 macOS 隔离安装候选补验反向迁移，不再依赖独立原生探针。在磁盘工具打开系统 Save 面板，将 1,438,547 字节的备份导出到工作区外；第二次导出在系统面板取消，只报告取消，不添加文件。独立检查验证外层清单、数据库归档以及 96 个文件体的摘要，文件体逐字节匹配原生工作区；业务数据快照及 SQLite 快检不变。全新 Chromium 测试配置本来没有原生文稿并设为深色，显式选取备份，确认页正确显示「Installed Workspace (tauri://localhost)」。恢复后切到浅色，TextEdit 读回原稿，Finder 下载的 54 字节与原生文件体一致；关闭并重开浏览器后同一活动代际、文稿与设置仍一致。[系统保存、取消与浏览器回读](../evidence/2026-12-05/macos-native-backup-export-return.json)

2026-12-05 同一 macOS 隔离候选补验 AC#5：原生 Open 面板选中同一备份后，分别撤销文件体目录写权限、用临时 HFS+ 卷制造低空间。两轮均显示可重试的具体错误；在保持各自故障条件时正常退出并启动新进程，TextEdit 仍打开原文稿。活动指针、184 条文件记录与 94 个文件体不变，两个 SQLite 库快检通过。恢复权限与空间后，在新进程重试导入；重载和再次正常重启都读回 75 字节的导入文稿，旧库与旧文件体仍可校验。[故障期间和重试后的快照](../evidence/2026-12-05/macos-workspace-import-fault-reopen.json)

2026-12-06 用本机联网的 macOS arm64 `0.1.2` 候选和独立空 HOME 复验正向迁移。磁盘工具经原生 Open 面板选取真实 Chromium 导出的合成备份，正确展示来源和 schema `2026120502`，恢复后重新载入桌面。正常退出前和新进程重开后，均在 TextEdit 和备忘录打开原文，外观明确选中深色而非自动。两次正常退出后的只读快照一致：登记库指向同一活动代际，文稿 48 字节的 SHA-256 与浏览器原文相同，原库与 96 个原文件体仍在，三份 SQLite 快检均为 `ok`。没有使用预留断网 HOME；此项不抵扣整机断网、Windows 实机或正式发行验收。 [实测回执](../evidence/2026-12-06/macos-current-browser-native-import.json)
