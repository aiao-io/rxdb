# 原生文件拖出：系统级验收

验证 `0b2ab3a6a` 引入的文件导出路径：从 Aiao Desktop 安装版拖出一个普通文件，系统接收的是同名、字节不变的副本。范围是 macOS Finder 和 Windows 文件资源管理器。浏览器下载、窗口内拖动、Rust 单测和 IPC 调用成功都不能证明系统接收了文件。

## 开始前

- 使用包含该提交的隔离候选，登记源码提交、应用版本与标识、系统版本与架构、安装包 SHA-256 和内嵌 Web 入口摘要。两平台各用独立工作区；不复用已预留的 Mac 离线 HOME 或 Windows 升级测试账户，不改系统安全策略。
- 在可见且未锁屏的本机桌面，将安装版和系统文件窗口并排。为 Finder 拖出、桌面图标拖出和取消各准备一个空的系统测试目录，不向真实用户目录拖放。
- 在系统测试目录另建合成源文件 `Native-Drag-Probe.txt`，先记录完整文件名、字节数和 SHA-256。在安装版内置 Finder 的 `Documents` 打开「更多 → 导入文件…」，选取该文件；用内置文本编辑读回，不重新保存。后续以导入前的源摘要比对，不从待验的拖出副本生成预期值。

当前 Mac 已准备[独立 arm64 候选和空 HOME](../evidence/2026-12-06/macos-native-drag-candidate.json)。该包已通过严格 ad-hoc 验签及内嵌拖出模块核对。[另一份空 HOME 上的界面复验](../evidence/2026-12-06/macos-native-drag-ui-attempt.json)已确认正常启动、导入、读回与退出；坐标手势没有产生外拖副本，窗口内拖动对照也未发生，需用实际鼠标复验。下列命令仍使用预留空 HOME。解锁后在仓库根、用本机 Terminal 执行下列命令；不双击应用，不与其他 Aiao Desktop 原生进程同时运行。这里只测拖出，不要求整机断网。

```bash
PIN=aiao-desktop/requirements/evidence/2026-12-06/macos-native-drag-candidate.json
pnpm nx run aiao-desktop-tauri:macos-drag-acceptance -- check "$PIN"
# 预检通过且准备好并排的系统 Finder 窗口后，在未锁屏的本机控制台执行：
pnpm nx run aiao-desktop-tauri:macos-drag-acceptance -- run "$PIN"
```

`check` 只读验签、核对摘要与空 HOME，不打开应用。`run` 再次做同样的检查，并拒绝锁屏、非本机控制台或已有 Aiao Desktop 进程；从空 HOME 启动候选。正常退出后依然显示 `manualAcceptance: not-verified`，须按下表观察实际的系统副本和取消结果。

Windows 使用同一 Web 构建的[独立 x64 NSIS 候选](../evidence/2026-12-06/windows-native-drag-candidate.json)。安装器、解包应用和包内拖出模块已核对，未在 Windows 执行，候选不带 Authenticode。把本地 `dist/aiao-desktop/windows-native-drag-15ad5e31d/` 中的安装器复制到已获准的 Windows x64 测试机。在独立测试账户的 PowerShell 对照仓库回执中的 `installer.sha256`，一致才进入安装和系统拖放验收；不要用它替换旧的生命周期 ZIP，不改系统签名或执行策略。

```powershell
Get-FileHash -LiteralPath '.\Aiao Desktop Workspace Test_0.1.2_x64-setup.exe' -Algorithm SHA256
```

## 操作和预期

| 场景         | 操作                                                                                                     | 通过条件                                                                                   |
| ------------ | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Finder 拖出  | 从安装版内置 Finder 把该文稿拖过应用窗口的外边界，保持按住直到系统显示可放置，再松手到空的系统测试目录。 | 系统目录出现一份同名文件，字节数及 SHA-256 与源一致；应用中的原件仍在 `Documents` 且可读。 |
| 桌面图标拖出 | 另复制一份同一文稿到安装版内置桌面；从该图标拖到另一个空系统目录。                                       | 同名、同摘要的副本落地，原件仍在安装版内置桌面。                                           |
| 取消系统拖放 | 从内置 Finder 开始拖出，等系统进入拖放后按 `Esc` 取消再松手。                                            | 取消目录为空，源文件不移动或进入废纸篓。随后从同一窗口重试能正常拖出。                     |
| 窗口内拖放   | 从内置 Finder 把一次性文稿拖进安装版窗口内的另一个目录，不越过窗口外边界。                               | 按原窗口内规则移动文件；没有向系统目录写入副本。                                           |

对系统副本在 Mac 用 `shasum -a 256`、在 Windows 用 `Get-FileHash -Algorithm SHA256`。分别记录四项的通过、失败或未运行，附实际拖放来源和目标、合成文件摘要及取消后的目录结果。签名与正式分发仍走 [EPIC-005](../epics/ADESK-EPIC-005.md#剩余验收顺序) 的独立门禁。
