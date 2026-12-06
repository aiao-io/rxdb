---
id: ADESK-US-107
title: 外壳交互验收补齐
status: Done
priority: Medium
epic: ADESK-EPIC-002
created: 2026-11-13
updated: 2026-12-06
tags: [desktop, shell, e2e]
dependsOn: [ADESK-US-101, ADESK-US-102]
capabilities: []
---

# 用户故事：外壳交互验收补齐

## 作为/我想要/以便

**作为** 在浏览器里使用 Aiao Desktop 的人
**我想要** 开机、锁屏、睡眠与窗口操作这些每天都会碰到的流程被验收守住
**以便** 这些行为改坏时在发布前就被发现，而不是只在代码里「应该能用」。

## 范围边界

### In Scope

- 开机流程（boot-screen 的动画与跳过入口）、锁屏与解锁（lock-screen）、睡眠与唤醒（session 服务）：进正式构建的冒烟。
- 菜单栏的状态栏面板（时钟、Wi-Fi 等）与控制中心：打开、切换与开关行为；开关与系统设置的持久化联动（[ADESK-US-102](ADESK-US-102-local-data-and-real-disk.md)）。
- 窗口交互：标题栏拖动、边角缩放、绿色按钮缩放与还原、多窗口的层叠与聚焦、⌘` 循环切换。集成应用 iframe 不截拖动指针已由 [ADESK-US-202](../application/ADESK-US-202-integrated-app-runtime.md) 验过，这里补内置应用与多窗口排布。快捷键由脚本派发的按键事件验收；真实键盘（含被浏览器与系统占用的组合）见 AC#8。
- 桌面外壳和内置应用的上下文菜单可用鼠标右键或触屏长按打开。长按打开底部菜单，拖动、滚动、编辑文本和操作内嵌控件保留各自的手势。
- 验收暴露的问题在此故事内修复；验收全部落在正式构建的 Chromium 冒烟里（与现有冒烟同标准：外网拦截、无页面错误）。

### Out of Scope

- 各内置应用的内部功能逐项验收（另立方向，见 [future-requirements](../../future-requirements.md)）。
- 触屏窗口布局、窄屏窗口操作与非 Chromium 浏览器（见 [ADESK-US-005](../platform/ADESK-US-005-cross-browser-smoke.md)）。
- 无障碍（读屏与纯键盘路径，见 [ADESK-US-108](ADESK-US-108-accessibility.md)）。

## 验收标准

| #   | 前置条件                           | 操作                                                                      | 预期结果                                                                                                   | 状态 |
| --- | ---------------------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 正式构建，视口 1440×900            | 打开桌面（不带 `boot=0`）                                                 | 开机画面出现并进入桌面；`/?boot=0` 与 `#noboot` 仍然直接进桌面                                             | ✅   |
| 2   | 桌面已打开                         | 从 Apple 菜单选「锁屏」，再解锁                                           | 锁屏画面出现，桌面与窗口被遮住；解锁后回到原状态                                                           | ✅   |
| 3   | 桌面已打开                         | 从 Apple 菜单选「睡眠」，再唤醒                                           | 睡眠画面出现；唤醒后桌面照常，没有页面错误                                                                 | ✅   |
| 4   | 桌面已打开                         | 点菜单栏时钟与 Wi-Fi 图标，再点外面                                       | 状态栏面板打开且内容与系统状态一致，点外面后关闭                                                           | ✅   |
| 5   | 桌面已打开                         | 打开控制中心，切换深色外观，再刷新页面                                    | 控制中心开关生效，刷新后设置仍在（与 US-102 的持久化联动）                                                 | ✅   |
| 6   | 打开 Finder                        | 拖动标题栏移动，拖右下角缩放，点绿色按钮两次                              | 窗口跟随指针；缩放后 keepOnScreen 保证窗口不跑出屏幕；缩放切换与还原正常                                   | ✅   |
| 7   | 打开三个窗口并互相重叠             | 依次点各窗口，再按 ⌘`                                                     | 焦点与层叠顺序符合点击顺序；⌘` 把最底层的可见窗口提到最前                                                  | ✅   |
| 8   | 本机 Chrome 的普通标签页，真实键盘 | 按下[能力矩阵](../../capability-matrix.md#快捷键)「快捷键」表里的每个组合 | 记录每个组合是否到达页面；到达的行为正确；没到达的（被浏览器或系统占用）在能力矩阵标注，并有可用的替代入口 | ✅   |
| 9   | 外网请求全部拦截                   | 依次完成第 1～7 条                                                        | 没有页面错误；控制台错误只有资源加载失败                                                                   | ✅   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：冒烟 [smoke.mjs](../../../apps/e2e/src/smoke.mjs)（`aiao-desktop-e2e:e2e`）新增 `shellInteraction` 检查组，各 AC 对应输出 JSON 里的检查项：第 1 条 boot、第 2 条 lock、第 3 条 sleep、第 4 条 statusPanels、第 5 条 controlCentre、第 6 条 dragResizeZoom、第 7 条 focusCycle、第 8 条是只在本机跑的真实键盘实测（不进 CI，结论记录在验收台账）、第 9 条脚本收集的页面错误与控制台错误。session 服务的状态机另补单测。

锁屏与登录后的账户名由 `shellInteraction.boot.accountName`、`shellInteraction.boot.finderHomeName` 和 `shellInteraction.account.settingsName` 验收。锁屏和设置的头像由 `shellInteraction.boot.accountAvatar` 和 `shellInteraction.account.settingsAvatar` 验收。`pwa.accountAvatarOffline` 验收断网后仍可加载头像。

`shellInteraction.boot.loginStartsWithoutFocusRing` 和 `shellInteraction.boot.loginShowsKeyboardFocusRing` 在延迟桌面样式的情况下验证刷新时没有焦点环，按 Tab 后显示焦点环。`shellInteraction.boot.loginWithKeyboardAfterReload` 验证按 Enter 登录。

`shellInteraction.boot.logoBeforeLogin` 验证静态闪屏阶段没有壁纸请求。`shellInteraction.boot.loginWallpaperLoadsAtLowPriority` 验证首次登录低优先级加载默认的 Blue Ridges 缩略图。`shellInteraction.boot.loginWallpaperFollowsSavedChoice` 验证下次登录能在桌面就绪前读取已保存的壁纸。`shellInteraction.boot.loginWallpaperRecoversFromExistingSettings` 验证升级时从 SQLite 恢复用户的壁纸，更新当前登录页并写入 `localStorage`。`shellInteraction.boot.earlyLoginWorksWhileWallpaperLoads` 验证背景图仍在加载时可以按 Enter 登录。

`shellInteraction.boot.finderPreloadedBeforeLogin` 在点击前检查 Finder 已读取用户目录。`shellInteraction.boot.loginBeforeDesktop` 和 `shellInteraction.boot.desktopShortcutsWaitForLogin` 验证此时桌面仍不可见且不接收快捷键。`shellInteraction.boot.earlyLoginWaitsForDesktop` 验证桌面准备期间按 Enter 会保留登录页和准备提示。

## 技术笔记

- 这些能力在 [US-101](ADESK-US-101-desktop-shell-baseline.md) 的 Out of Scope 里，实现早已存在（session.ts、boot-screen、lock-screen、status-panels、control-centre、window-frame），缺的是验收；冒烟目前依赖 `?boot=0` 跳过开机，开机流程的用例要么跑真动画路径，要么加一个缩短动画的测试参数。
- 睡眠在浏览器里是模拟状态（遮罩/熄屏动画），唤醒即恢复，不真的挂起页面。
- 状态栏面板与控制中心走 menu.ts / popover.ts 的通用浮层，验收时一并覆盖浮层的开关语义。

## 实现文件

- `aiao-desktop/apps/e2e/src/smoke.mjs` — `shellInteraction` 检查组。
- `aiao-desktop/apps/web/src/app/services/session.ts`、`components/boot-screen.ts`、`components/lock-screen.ts` — 开机/锁屏/睡眠修复。
- `aiao-desktop/apps/web/src/app/components/menubar/` — 状态栏面板与控制中心修复。
- `aiao-desktop/apps/web/src/app/components/window-frame.ts`、`services/window-manager.ts` — 拖动/缩放/聚焦修复。

## 本轮验收（2026-11-14）

开机/跳过开机、锁屏、睡眠、状态栏面板、控制中心持久化、拖动缩放、层叠与窗口切换及外网失败路径由 `shell-interaction` 验收；有界面替代入口的快捷键已写入能力矩阵。

原始记录：[Chromium最终聚合检查](../../evidence/2026-11-14/chromium-verify.json)；执行环境、命令和证据边界见[证据索引](../../evidence/2026-11-14/README.md)与[验收台账](../../verification-report.md)。

AC#8 已于 2026-11-14～2026-11-15 由用户在本机 Chrome 普通标签页手按九组组合完成逐项记录，详见[人工反馈与边界](../../evidence/2026-11-14/manual-chrome-acceptance.md)及[原始按键事件](../../evidence/2026-11-14/manual-keyboard-probe-events.json)。未到达页面的目标组合与可用界面入口已登记在能力矩阵；不声明被占用或未送达的组合可用。⌘+Backquote 的本轮菜单切至 Notes 依据用户直接反馈，事后探针快照仍为 Calculator，未冒充自动状态变化证据。

## 窄窗口工具栏验收（2026-12-05）

应用根据自己的窗口宽度切换紧凑工具栏。Finder 用原生下拉框切换四种文件视图。Safari 在同一行保留地址栏、返回和新建标签页，其他操作从「更多」进入。照片、时钟和活动监视器收拢视图选择，文本编辑的格式工具可以用箭头或触摸滑动。

`mobile-toolbars` 在 320 CSS 像素宽度逐个打开启动台应用，检查工具栏操作的裁切和遮挡。在 390 CSS 像素宽度验证 Finder 四种视图、Safari 标签页、日历视图、邮件搜索和文本编辑的格式工具。`a11y.compactToolbar.keyboard` 检查窄窗口中 Safari 的 Tab 顺序和菜单关闭后焦点返回。[触屏冒烟](../../../apps/e2e/src/groups/mobile-toolbars.mjs) · [键盘冒烟](../../../apps/e2e/src/groups/a11y.mjs)

## 上下文菜单的触屏入口

长按桌面图标、桌面空白处、Dock、菜单栏、启动台和小组件可打开当前目标的操作菜单。Finder、通讯录、邮件、地图、信息、音乐、备忘录、照片、提醒事项、Safari、股市、终端和 GitHub Desktop 的现有右键入口同时支持触屏长按。

Chromium 触屏冒烟覆盖文件操作、桌面外壳、内置应用、GitHub 文件和提交等路径，同时验证拖动和输入控件。 [触屏冒烟](../../../apps/e2e/src/groups/mobile-context-menus.mjs)

2026-12-06：在同一 `main-ACHPFC2I.js` 上复现键盘登录后冒烟抢先读状态。诊断见界面随后显示准备提示，期间桌面始终不可交互。修正后的用例确认桌面样式请求确实被阻塞，等准备提示出现后查 `inert`，放行样式后必须进入桌面并移除登录壳。Chromium 定向三轮零重试全过；产品行为没有改动。[红绿回执](../../evidence/2026-12-06/shell-interaction-early-login-regression.json)。

## References

- [ADESK-US-101 桌面外壳与内置应用基线](ADESK-US-101-desktop-shell-baseline.md)
- [ADESK-US-102 本地数据与真实磁盘](ADESK-US-102-local-data-and-real-disk.md)
- [能力矩阵](../../capability-matrix.md)
