---
id: ADESK-US-101
title: 桌面外壳与内置应用基线
status: Done
priority: High
epic: ADESK-EPIC-002
created: 2026-11-12
updated: 2026-12-05
tags: [desktop, shell, e2e]
dependsOn: []
capabilities: []
---

# 用户故事：桌面外壳与内置应用基线

## 作为/我想要/以便

**作为** 在浏览器里使用 Aiao Desktop 的人
**我想要** 像在 macOS 上一样，通过菜单栏、Dock、启动台和聚焦搜索打开应用、操作窗口
**以便** 不安装任何东西，就能在浏览器里用桌面外壳和启动台里的内置应用（外壳与应用能做什么、不能做什么，以本故事的范围边界和[能力矩阵](../../capability-matrix.md)为准）。

## 范围边界

### In Scope

- 外壳：菜单栏（Apple 菜单与前台应用菜单）、Dock、桌面、窗口（打开、关闭、最小化进 Dock 与还原）、启动台、聚焦搜索、通知中心。
- 内置应用：启动台列出的内置应用都能打开；Finder 浏览虚拟文件系统，Calculator 能计算，Notes 能输入，Terminal 在页面里运行 Vivari。
- 正式构建上的 Chromium 冒烟（`apps/e2e`）：外网请求全部拦截，全程不出现页面错误。

### Out of Scope

- 保存状态：本故事验收时文件与设置只在内存中；本地库与真实磁盘由 [ADESK-US-102](ADESK-US-102-local-data-and-real-disk.md) 承接。
- 外网内容的显示效果（壁纸、地图瓦片、天气、Safari 原站网页、网站图标、网页字体），见 [D-04](../../decisions.md#d-04外网内容可缺失)。
- 开机、锁屏与睡眠流程，窗口拖动、缩放与全屏，状态栏面板与控制中心，各应用的内部功能。
- 非 Chromium 浏览器、触屏与移动端尺寸、无障碍，以及正式部署。

## 验收标准

| #   | 前置条件                | 操作                                                 | 预期结果                                                                                                                                                                  | 状态 |
| --- | ----------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 正式构建，视口 1440×900 | 打开 `/?boot=0`                                      | Finder 窗口、菜单栏与默认的 Dock 入口出现（入口清单由 [ADESK-US-201](../application/ADESK-US-201-application-system.md) #4 接替）；页面没有运行时全局入口，也没有内联脚本 | ✅   |
| 2   | 桌面已打开              | 在 Finder 里双击 `Documents`                         | 窗口标题变为 `Documents`                                                                                                                                                  | ✅   |
| 3   | 从 Dock 打开 Calculator | 依次按 AC、1、2、+、3、=                             | 显示 15                                                                                                                                                                   | ✅   |
| 4   | Calculator 在前台       | 打开 Apple 菜单，再看前台应用菜单                    | Apple 菜单含 `About This Mac`；前台应用菜单显示 `Calculator`                                                                                                              | ✅   |
| 5   | Calculator 已打开       | 点黄色按钮最小化，再点 Dock 里的 Calculator          | 窗口隐藏进 Dock，再完整还原                                                                                                                                               | ✅   |
| 6   | 从 Dock 打开 Terminal   | 输入 `echo VIVARI_SMOKE` 并回车                      | 页面处于跨源隔离；命令与输出都出现在 xterm 里，命令由 Vivari 在页面里执行                                                                                                 | ✅   |
| 7   | 桌面已打开              | 点 Dock 里的启动台，再按 Esc                         | 启动台打开，随后关闭                                                                                                                                                      | ✅   |
| 8   | 桌面已打开              | 按 ⌘ 空格，输入 `calc`                               | 聚焦搜索选中 Calculator                                                                                                                                                   | ✅   |
| 9   | 桌面已打开              | 点两次菜单栏时钟                                     | 第一次打开带小组件的通知中心，第二次关闭                                                                                                                                  | ✅   |
| 10  | 桌面已打开              | 从 Dock 打开 Notes，再从启动台逐个搜索并打开内置应用 | Notes 有输入框；每个内置应用的窗口都出现（游戏与集成应用另有检查组）                                                                                                      | ✅   |
| 11  | 外网请求全部拦截        | 依次完成 #1～#10                                     | 没有页面错误；控制台错误只有资源加载失败                                                                                                                                  | ✅   |

验收证据：[smoke.mjs](../../../apps/e2e/src/smoke.mjs)（`aiao-desktop-e2e:e2e`）。各 AC 对应输出 JSON 里的检查项：#1 `shell`，#2 `finderNavigates`，#3 `calculatorWorks`，#4 `appleMenu` 与 `appMenu`，#5 `minimized`、`dockKeepsHeightWhenMinimized` 与 `restored`，#6 `terminalState`，#7 `launchpadOpens` 与 `launchpadCloses`，#8 `spotlightFinds`（用脚本派发的按键触发，真实键盘上的可用性见[能力矩阵](../../capability-matrix.md#快捷键)），#9 `notificationsOpen` 与 `notificationsClose`，#10 `notesWorks`、`everyAppOpens` 与 `unopened`，#11 脚本收集的页面错误与控制台错误。结论见[验收台账](../../verification-report.md#浏览器冒烟)。

`shell.wheelZoomBlocked`、`shell.pinchZoomBlocked` 和 `shell.wheelScrollAllowed` 验证网页桌面拦截 Ctrl 滚轮的默认操作、配置触屏手势仅允许平移，并保留普通滚轮的默认操作。[外壳冒烟](../../../apps/e2e/src/groups/shell.mjs)

`calculatorInput.displayFit` 验证长结果完整显示为单行并右对齐，窗口变窄后继续适配，清零后恢复当前窗宽下未缩放的字号。[计算器冒烟](../../../apps/e2e/src/groups/calculator-input.mjs)

预览将 PDF 页码放在标题下方，工具栏提供缩放、旋转、分享与 PDF 查找。`contentActions.previewDocumentLayout` 验证从预览选文件打开、按窗口适配、实际大小与旋转。`a11y.preview.keyboardControls` 验证用键盘切换缩略图、调整边栏宽度、查找高亮及焦点回归。[预览冒烟](../../../apps/e2e/src/groups/content-actions.mjs) · [无障碍冒烟](../../../apps/e2e/src/groups/a11y.mjs)

`tvStreams.playback` 验证真实片单、精选轮播、搜索、按需加载 HLS、失败重试与电影续播。`mediaShelves.tv` 验证本地样片、拖放导入、重名处理、解码失败提示、刷新后从 Finder 打开视频。`a11y.tv` 验证侧栏、频道与资料库的键盘访问、退出播放后的焦点回归和无障碍扫描。[TV 冒烟](../../../apps/e2e/src/groups/tv-streams.mjs) · [资料库冒烟](../../../apps/e2e/src/groups/media-shelves.mjs) · [无障碍冒烟](../../../apps/e2e/src/groups/a11y.mjs)

`sidebarPanes.resizeAndScroll` 逐一验证内置应用的毛玻璃边栏，覆盖分隔线拖动、键盘调宽、滚轮滚动和透明滚动条轨道。`a11y.voice.sidebarKeyboard` 另验证语音备忘录分隔线的 Tab 路径和键盘宽度边界。[边栏冒烟](../../../apps/e2e/src/groups/sidebar-panes.mjs) · [无障碍冒烟](../../../apps/e2e/src/groups/a11y.mjs)

`scrollingHeaders.finder` 和 `scrollingHeaders.settings` 验证 Finder 和系统设置的内容向上滚动时经过毛玻璃标题栏下方，标题栏保持可见并可操作。Finder 列表的列标题在进入列表和滚动后都紧贴工具栏底边，仍可点击排序。[滚动冒烟](../../../apps/e2e/src/groups/scrolling-headers.mjs)

`mediaShelves.books` 验证图书馆加载真实封面、按作者筛选、阅读公版正文、跳转目录、刷新后继续阅读，以及打开与关闭本机文本。`a11y.books` 验证图书馆与阅读器的键盘焦点和无障碍扫描。[图书冒烟](../../../apps/e2e/src/groups/media-shelves.mjs) · [无障碍冒烟](../../../apps/e2e/src/groups/a11y.mjs)

`mediaShelves.podcasts` 验证播客首页的 Anyway.FM 精选、196 条单集、目录搜索、透明滚动条、进度条拖动与键盘定位、失败重试、倍速、最小化暂停与本机音频。`a11y.podcasts` 覆盖侧栏、节目详情的键盘访问及无障碍扫描。[媒体冒烟](../../../apps/e2e/src/groups/media-shelves.mjs) · [无障碍冒烟](../../../apps/e2e/src/groups/a11y.mjs)

`safariStorage.smartSearch` 验证 Safari 地址栏的收藏格子和分组结果，以及点击收藏、历史和匹配项或用方向键选中后回车能打开对应地址。`safariStorage.tabReordering` 验证标签跟随指针、相邻标签让位、拖至末尾、保持当前页及移出标签栏后取消。`safariStorage.sidebarSpacing` 验证展开 Safari 侧栏后，个人收藏和阅读列表的标题与条目两侧均有留白。[Safari 冒烟](../../../apps/e2e/src/groups/safari-storage.mjs)

## 技术笔记

Chromium 冒烟的 `shell.fileBackedIcons` 验证 Dock 的 Finder 图标和菜单栏图标从 `public/icons/desktop/` 加载为独立资源。[shell.mjs](../../../apps/e2e/src/groups/shell.mjs)

桌面最初是一份单文件 HTML 的全局脚本运行时，现已全部改写为 Angular 组件与服务：页面不再挂 `WM`、`APPS` 等全局入口，也不注入脚本（AC#1 验证）。应用由 [registry.ts](../../../apps/web/src/app/apps/registry.ts) 登记，Books 有独立的图书馆和阅读器。终端要求跨源隔离（[D-05](../../decisions.md#d-05终端依赖跨源隔离)），冒烟的静态服务器与开发服务器都返回所需的响应头。`?boot=0` 或 `#noboot` 跳过开机动画，冒烟依赖这一点。

TV 参照 macOS 的 Apple TV，侧栏提供搜索、主页、直播和资料库。主页提供大幅精选、横向片单和继续观看。在线播放使用独立播放视图，退出时将电影进度写入桌面本地偏好。[Apple TV 导航](https://support.apple.com/en-hk/guide/tvapp/atvb5e608b5e/web) · [Apple TV 浏览指南](https://support.apple.com/en-hk/guide/tvapp/atvbb35c9fc3/web) · [封面出处与授权](../../../apps/web/public/media/tv/CREDITS.txt)

TV 片单包含 Mux 的 Big Buck Bunny、Tears of Steel 和公开 HLS 版 Sintel。直播取自 Free-TV 清单中通过浏览器直连验证的频道。点选后直接请求所选片源，播放器优先使用原生 HLS，按需加载 hls.js 支持 MSE。台源可用性取决于提供方与观看地区。[内置频道](../../../apps/web/src/app/apps/shelf/tv/tv-channels.ts) · [Mux HLS 影片](https://test-streams.mux.dev/) · [Free-TV 清单](https://github.com/Free-TV/IPTV)

把 MP4、MOV 或 WebM 拖入 TV 资料库，文件会写入 Finder 的 `~/Movies/TV`。在资料库双击文件或聚焦后按 Enter 可在 TV 内播放，Finder 使用文件的默认打开方式。首次创建资料库时放入 3 秒的 `TV Sample.mp4`，由用户在 Finder 管理。[内置样片](../../../apps/web/public/media/tv/tv-sample.mp4)

Books 的书架参照本机 macOS 15.7.9 的 Apple Books。标准窗口为 1024 × 768，搜索框置于 200 点侧栏的交通灯下方。六本英文公版书随桌面发布，阅读位置存入桌面偏好。[原版来源与资源说明](../../../apps/web/src/app/apps/books/SOURCES.md)

播客参照 Apple「播客」的窗口布局，提供公开节目选集、搜索、节目详情和本机音频入口。精选目录采用发布方 RSS 快照，播放时直连原始音频。[节目来源与界面参考](../../../apps/web/src/app/apps/podcasts/SOURCES.md)

## 实现文件

- `aiao-desktop/apps/web/src/app/pages/desktop-page.ts` — 桌面页，组合外壳各层。
- `aiao-desktop/apps/web/src/app/components/` — 菜单栏、Dock、窗口层、启动台、聚焦搜索、通知中心与小组件。
- `aiao-desktop/apps/web/src/app/services/` — 窗口管理、Dock、会话（开机、锁屏、睡眠）、虚拟文件系统等页面级状态。
- `aiao-desktop/apps/web/src/app/apps/` — 内置应用与应用登记表。
- `aiao-desktop/apps/e2e/src/smoke.mjs` — 冒烟。

## 2026-11-14 回归

启动台搜索后立即按Enter，改为使用当前筛选结果，避免DOM尚未刷新时打开旧网格首项。确定性[红测试](../../evidence/2026-11-14/app-search-enter-red.json)与[绿测试](../../evidence/2026-11-14/app-search-enter-green.json)覆盖FaceTime；原有逐应用启动断言保留。

## References

- [ADESK-EPIC-002](../../epics/ADESK-EPIC-002.md)
- [D-04](../../decisions.md#d-04外网内容可缺失)、[D-05](../../decisions.md#d-05终端依赖跨源隔离)
