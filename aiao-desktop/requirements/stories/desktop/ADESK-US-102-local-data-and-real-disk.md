---
id: ADESK-US-102
title: 本地数据与真实磁盘
status: Done
priority: High
epic: ADESK-EPIC-002
created: 2026-11-12
updated: 2026-12-05
tags: [desktop, rxdb, sqlite, opfs, terminal, e2e]
dependsOn: [ADESK-US-101]
capabilities: []
---

# 用户故事：本地数据与真实磁盘

## 作为/我想要/以便

**作为** 在浏览器里使用 Aiao Desktop 的人
**我想要** 桌面上的文件是真文件、系统与应用的数据刷新后还在，终端也能看到并修改同一块磁盘
**以便** 像用一台真电脑一样，在 Finder、TextEdit 与终端之间来回处理同一批文件。

## 范围边界

### In Scope

- 本地库：`@aiao/rxdb` + `@aiao/rxdb-adapter-sqlite-wasm`，OPFS 可用时库文件在 OPFS（[D-07](../../decisions.md#d-07系统数据存在本地-sqlite)）。系统设置、桌面图标位置、最近使用与各内置应用的数据都在库里，首次打开写入内置内容，之后保留改动。
- 磁盘：目录树是 tree 插件的 `DesktopFile` 实体，文件体由 storage 插件放在 OPFS（[D-08](../../decisions.md#d-08文件体由-storage-插件放在-opfs)）；改写前虚拟文件系统里的全部条目都变成真文件，大小与日期是真实值；废纸篓是 `~/.Trash`，应用是带 `Contents/Info.plist` 的程序包。
- Finder、桌面图标（来自 `~/Desktop`）、聚焦搜索、TextEdit（读写真实内容）、预览（显示文件本身）与 Dock 的废纸篓都读同一块磁盘；磁盘工具的「抹掉」恢复内置内容。
- 包管理器：全新浏览器存储中可首次加载 npm/npx、pnpm、Yarn 与 Corepack；npm 能安装依赖并交给 Node 执行。
- 运行时：Python / python3、pip、科学计算与质量工具、tsc / tsgo、Bun 和 SQLite 的同源资源随构建提供，按需加载。
- 终端：打开时把磁盘复制进 Vivari，从 `~` 开始，终端与桌面两边的改动互相同步；补上 `touch`、`mv`、`cp`、`open`，shell 展开 `~` 与 `$NAME`（[D-09](../../decisions.md#d-09终端按需复制磁盘)）。

### Out of Scope

- 任意 Python 原生扩展、原生 pip 的完整子命令、Web 服务预览与 TCP 中继；Python 包安装使用 Vivari 的项目内包存储。

- 任意 npm 包的兼容保证、原生 Node 扩展与构建工具的完整兼容性；受 Vivari 支持范围限制。Yarn 1.22.22 的 `--version` 会额外打印 Vivari 的 `process.exit called` 异常；常规版本查询使用 `yarn versions --json`，此上游问题未修复。
- `node_modules` 同步回磁盘、glob（`*`）展开、`ls -l` 等 Vivari shell 本身没有的能力。
- 多个标签页同时打开时的实时互通：每个标签页各有一台虚拟机与一份内存索引，写入落在同一个库，刷新后才看到另一个标签页的改动。
- 视频、音频、HEIC 等占位文件的真实播放与解码；库与文件体的备份、导出与跨设备同步（候选见 [future-requirements](../../future-requirements.md) 的「本地数据保障」）。
- 保存失败、存储配额不足、存储不可用与写入被打断后的恢复：本故事只验收成功路径，失败路径没有验收，见[验收台账](../../verification-report.md#尚未证明)。
- 非 Chromium 浏览器。

## 验收标准

| #   | 前置条件                               | 操作                                                                     | 预期结果                                                                                                       | 状态 |
| --- | -------------------------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 全新浏览器配置，正式构建               | 打开 `/?boot=0`                                                          | OPFS 里有 `aiao-desktop@…sqlite` 库文件，storage 插件的 `aiao-desktop-files/blobs/` 下有文件体                 | ✅   |
| 2   | 桌面已打开                             | 看桌面图标                                                               | 除 Macintosh HD 外的图标就是 `~/Desktop` 里的条目                                                              | ✅   |
| 3   | 桌面已打开                             | 双击桌面上的 `prasenx.txt`                                               | TextEdit 显示文件的真实内容                                                                                    | ✅   |
| 4   | 桌面已打开                             | 双击桌面上的截图                                                         | 预览显示文件本身（1440 宽的 PNG）                                                                              | ✅   |
| 5   | 打开终端                               | 依次执行 `pwd`、`cat Desktop/prasenx.txt`、`ls ~/Desktop`                | 从 `/Users/stevejobs` 开始，读到与 Finder 相同的文件与内容                                                     | ✅   |
| 6   | 终端已打开                             | `echo … > ~/Desktop/terminal-note.txt`                                   | 桌面上出现 `terminal-note.txt`                                                                                 | ✅   |
| 7   | 终端已打开                             | 用 `touch`、`mv`、`cp` 在 `~/Desktop` 里建、改名、复制文件               | 改名后的文件与副本出现在桌面上，改名前的文件不在                                                               | ✅   |
| 8   | 终端已打开                             | `open ~/Desktop/terminal-note.txt`                                       | TextEdit 打开并显示终端写进去的内容                                                                            | ✅   |
| 9   | 终端已打开                             | 在 Finder 的「桌面」里新建文件夹，再在终端 `ls ~/Desktop`                | 桌面出现 `untitled folder`，终端里也列得出来                                                                   | ✅   |
| 10  | 完成 #6 与 #9                          | 刷新页面                                                                 | `terminal-note.txt` 与 `untitled folder` 仍在桌面上                                                            | ✅   |
| 11  | 桌面已打开                             | 用聚焦搜索切到深色外观，再刷新页面                                       | 仍是深色外观（系统设置在库里）                                                                                 | ✅   |
| 12  | 桌面已打开                             | 在备忘录里新建一条并输入文字、在提醒事项里新建一条，再刷新页面           | 两条都还在（内置应用的数据在库里）                                                                             | ✅   |
| 13  | 磁盘上有改动                           | 在磁盘工具里抹掉 Macintosh HD                                            | 磁盘上的改动全部消失，内置内容恢复（「抹掉」只重置磁盘卷，系统设置与各应用的记录不在其中）                     | ✅   |
| 14  | 外网请求全部拦截                       | 依次完成 #1～#13                                                         | 没有页面错误；控制台错误只有资源加载失败                                                                       | ✅   |
| 15  | 全新浏览器存储，终端已启动             | 执行 npm/npx、pnpm、Corepack 的版本命令及 `yarn versions --json`         | 各工具从同源 vendor 首次加载，输出固定版本，命令结束后 shell 继续可用                                          | ✅   |
| 16  | npm 已加载，测试 registry 提供固定依赖 | `npm install` 后用 Node 加载安装的模块                                   | 下载、校验、解包与模块执行成功，测试不访问真实外网 registry                                                    | ✅   |
| 17  | 全新浏览器存储，外网阻断               | 首次执行 Python / python3，运行脚本并写入桌面文件                        | 真实 CPython 执行成功，桌面出现同一文件，打开终端时未提前加载运行时                                            | ✅   |
| 18  | 测试来源提供固定纯 Python wheel        | pip 安装后在新 Python 进程 import，再执行 pip freeze                     | 项目内包存储恢复成功，版本和执行结果正确                                                                       | ✅   |
| 19  | 外网阻断                               | import 科学计算库、Web 库与文件处理库                                    | NumPy、pandas、SciPy、scikit-learn、FastAPI、Flask、httpx、requests、SQLAlchemy、openpyxl、Rich 与时区数据可用 | ✅   |
| 20  | 外网阻断                               | 执行 pytest、Black、mypy 与 Ruff                                         | 真实测试通过，版本可查询，Ruff 检查与格式化可执行                                                              | ✅   |
| 21  | 外网阻断                               | tsc 编译 TypeScript 后交给 Node 执行；执行 tsgo 与 Bun                   | 编译结果、编译器版本与 Bun 表达式输出正确                                                                      | ✅   |
| 22  | 外网阻断                               | node:sqlite 建表写入后重新打开；bun:sqlite 执行查询                      | SQLite WASM 真正执行 SQL，数据与预期一致                                                                       | ✅   |
| 23  | 终端在桌面目录建好项目                 | 执行 `init`、`add`、`commit`、`status`、`log`，再重开终端                | 暂存状态、提交哈希、退出码、管道与重定向正确；双标签暂存均保留                                                 | ✅   |
| 24  | 终端已初始化 Git 仓库，Finder 打开项目 | 按 `⌃⇧.`、点 View 菜单的 Show Hidden Files，或在内置终端写入 Finder 偏好 | `.git` 默认隐藏。开启后四种视图均可见，目录可在分栏展开。刷新后保留，关闭后隐藏                                | ✅   |

验收证据：[smoke.mjs](../../../apps/e2e/src/smoke.mjs)（`aiao-desktop-e2e:e2e`）。各 AC 对应输出 JSON 里的检查项：#1 `diskState.sqliteInOpfs` 与 `diskState.fileBodiesInOpfs`，#2 `diskState.desktopFromFolder`，#3 `diskState.textEditShowsFile`，#4 `diskState.previewShowsImage`，#5 `diskState.shellStartsAtHome`、`shellReadsFile` 与 `shellListsDesktop`，#6 `diskState.shellWritesDisk`，#7 `diskState.shellCommandsWork`，#8 `diskState.openCommandOpensTextEdit`，#9 `diskState.finderFolderOnDesktop` 与 `shellSeesFinderChange`，#10 `persistence.fileSurvivesReload` 与 `folderSurvivesReload`，#11 `persistence.settingsSurviveReload`，#12 `persistence.noteSurvivesReload` 与 `reminderSurvivesReload`，#13 `persistence.eraseRestoresDisk`，#14 脚本收集的页面错误与控制台错误；#10～#13 都在同一次运行里刷新页面后检查。磁盘、终端同步、shell 补丁、补充命令与各应用的数据转换另有 web 的单测（`aiao-desktop-web:test`）。结论见[验收台账](../../verification-report.md#浏览器冒烟)。

Git 验收对应 `disk-terminal` 组的 `diskState.gitCommandsWork`、`diskState.gitShellSemantics`、`diskState.gitTabsShareIndex` 和 `diskState.gitHistorySurvivesReopen`。`git init` 回显 `/Users/stevejobs` 下的真实仓库路径；`diskState.shellStartsAtHome` 同时核对 `$HOME`、`$USER` 与 `$LOGNAME`。终端复用桌面内置的 wasm-git，在支持 WebAssembly JSPI 的浏览器上操作本地仓库。

包管理器补验（2026-11-15）：#15 对应新增 `terminal-packages` 检查组的 `terminalPackages.vendorAssets`、`npm`、`npx`、`pnpm`、`yarn`、`corepack`，#16 对应 `installsDependency` 与 `runsDependency`。打包与下载校验由 `aiao-desktop:runtime-test:coverage` 验证，产物漏发与损坏由 `aiao-desktop:deploy-test` 验证；结果见[本轮证据](../../evidence/2026-11-15/README.md)。

运行时补验：#17～#22 对应 `terminal-runtimes` 检查组。Python REPL 在同一项目目录恢复 pip 包、按需加载 NumPy，并在退出后回写文件；`pythonInput` 检查终端逐键输入能被 `input()` 完整读取。Bun 另覆盖 TS 文件与参数、`Bun.file` / `Bun.write` 共享桌面文件、package.json 的 pre / post 脚本、退出码和 REPL；`terminal-packages` 的 `bunx`、`bunInstallsDependency` 与 `bunRunsDependency` 覆盖包执行入口及固定 registry 的真实安装与执行。完整资源清单与兼容边界见[终端资源说明](../../../scripts/vivari/README.md)。首次资源接入的浏览器报告与脚本门禁结果登记在[2026-11-15 证据](../../evidence/2026-11-15/README.md)，Bun 与 Python 的终端交互补验见[2026-11-16 证据](../../evidence/2026-11-16/README.md)。

#24 由 `disk-terminal` 组的 `diskState.finderHiddenGitDirectory`、`diskState.finderHiddenFilesDefaults` 和 `a11y` 组的 `a11y.finder.hiddenFilesMenu` 验收。`⌘⇧.` 在按键能传到页面时仍可用，菜单提示 `⌃⇧.`。内置终端执行 `defaults write com.apple.finder AppleShowAllFiles -bool true` 开启，执行同一命令并传入 `false` 关闭。三个入口共用本地库中的偏好，写入后立即更新 Finder。

`worldClock.cityRetry` 覆盖城市写入及删除重试，`clockAlarms.retry`、`clockAlarms.reload` 与 `clockAlarms.failedToggle` 覆盖闹钟写入重试、编辑后重载及开关写入失败。

2026-12-05 的 `localFaceTime.scope` 检查练习通话入口及窗口和表单的文案精简。`musicPlayback.retry` 检查音乐页的文案精简与播放失败重试。见 [FaceTime 冒烟](../../../apps/e2e/src/groups/local-facetime.mjs)及[音乐冒烟](../../../apps/e2e/src/groups/music-playback.mjs)。

## 技术笔记

- 写操作经 [file-system.ts](../../../apps/web/src/app/services/file-system.ts) 的串行队列进入 [rxdb-disk-store.ts](../../../apps/web/src/app/disk/rxdb-disk-store.ts)：先写文件体、再写行，行写失败就删掉刚写的文件体。界面读的那棵树由 `DesktopFile` 的活查询组装，谁改了文件行，Finder、桌面与 Dock 都跟着变。
- 种子内容在 [disk-seed.ts](../../../apps/web/src/app/disk/disk-seed.ts) 与 [seed-text.ts](../../../apps/web/src/app/disk/seed-text.ts)；图片由 [photo-encoder.ts](../../../apps/web/src/app/services/photo-encoder.ts) 把 Finder 缩略图用的同一套插画渲染成 PNG / JPEG。
- 终端：[virtual-machine.ts](../../../apps/web/src/app/vm/virtual-machine.ts) 管理共用的虚拟机，[disk-vm-sync.ts](../../../apps/web/src/app/vm/disk-vm-sync.ts) 负责双向同步，[shell-patch.ts](../../../apps/web/src/app/vm/shell-patch.ts) 与 [coreutils.ts](../../../apps/web/src/app/vm/coreutils.ts) 是 shell 补丁与补充命令。
- 桌面账号的显示名与短用户名定义在 [user-profile.ts](../../../apps/web/src/app/shared/user-profile.ts)。短用户名决定磁盘主目录与终端环境；旧库改名由 `upgrade-legacy` 组的 `upgradeLegacy.legacyHomeRenamed` 验收，复制文件或清空浏览器存储不是升级步骤。
- 内置应用的数据：每个应用一份 `<app>.entities.ts` 与 `<app>.seed.ts`，登记在 [entities.ts](../../../apps/web/src/app/data/entities.ts) 与 [seeds.ts](../../../apps/web/src/app/data/seeds.ts)；备忘录、提醒事项、日历、通讯录、邮件、信息、照片、音乐、语音备忘录、股票、天气（城市）、时钟（世界时钟）、无边记（笔迹）、Safari（书签、阅读列表、历史）、地图（收藏地点）、FaceTime（通话记录）、书架与字体册，各是一个数据域。选中项、搜索词、播放进度与外网拉来的行情、天气、网页仍是运行时状态；活动监视器的进程表是模拟读数，没有进库。
- 随之改变的行为：所有窗口共用库里的数据（原先每个窗口各持一份）；记录 id 从数字变成 UUID（`data-id`、`data-ri`、`data-ev` 等属性值随之变化，选择器不变）；邮件按邮箱过滤（发出的邮件进「已发送」）；备忘录输入后 0.42 秒自动保存；写入是异步的，新建的记录等活查询带回后才出现。
- 数据底座：[desktop-database.ts](../../../apps/web/src/app/data/desktop-database.ts)、[desktop-data.ts](../../../apps/web/src/app/data/desktop-data.ts)（连库、初始数据）、[preferences.ts](../../../apps/web/src/app/data/preferences.ts)（系统偏好键值）、[live-query.ts](../../../apps/web/src/app/data/live-query.ts)。

- 包管理器资源按 Vivari 1.3.0 的 gzip 索引格式生成，版本与源发布包 SHA-512 固定在 [tools.json](../../../scripts/vivari/tools.json)，来源对应其 `sourceCommit`。npm 的 Arborist 与 node-gyp 适配由 Vivari 加载器执行。生成过程不运行下载包的生命周期脚本。
- `aiao-desktop-web:prepare-vendor` 是构建与开发服务器的前置任务，将资源生成到 `node_modules/.cache/aiao-desktop/vivari/vendor`，再复制到产物 `/vendor/`。首轮准备需要 registry 网络和宿主 `tar`，合格缓存可离线复用；资源保持按命令首次使用加载。

## 实现文件

- `aiao-desktop/apps/web/src/app/data/` — 本地库、初始数据与偏好。
- `aiao-desktop/apps/web/src/app/disk/` — 磁盘实体、存储后端、目录树与种子内容。
- `aiao-desktop/apps/web/src/app/vm/` — 终端虚拟机与同步。
- `aiao-desktop/apps/web/src/app/services/file-system.ts`、`system-settings.ts` — 磁盘门面与系统设置持久化。
- `aiao-desktop/apps/e2e/src/smoke.mjs` — 冒烟。

## References

- [ADESK-EPIC-002](../../epics/ADESK-EPIC-002.md)
- [D-07](../../decisions.md#d-07系统数据存在本地-sqlite)、[D-08](../../decisions.md#d-08文件体由-storage-插件放在-opfs)、[D-09](../../decisions.md#d-09终端按需复制磁盘)
