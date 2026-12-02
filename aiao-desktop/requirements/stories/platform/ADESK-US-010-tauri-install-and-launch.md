---
id: ADESK-US-010
title: Tauri 安装版与首次启动
status: Backlog
priority: High
epic: ADESK-EPIC-005
created: 2026-11-22
updated: 2026-12-02
tags: [platform, desktop, tauri, installer]
dependsOn: []
capabilities: []
---

<!--
INVEST 检查清单:
- [x] Independent (独立): 安装和启动可以先于数据迁移与版本生命周期交付
- [x] Negotiable (可协商): 安装包格式、发布渠道和首次启动界面在计划阶段确定
- [x] Valuable (有价值): 用户可以脱离浏览器标签页使用 Aiao Desktop
- [x] Estimable (可估算): 范围限定为 macOS / Windows 安装、启动和最小权限
- [x] Small (小): 不包含数据迁移、更新、卸载数据处理和系统级集成
- [x] Testable (可测试): 干净设备安装、离线启动、退出重开和失败重试均可独立验收
-->

# 用户故事：Tauri 安装版与首次启动

## 作为/我想要/以便

**作为** 想长期使用 Aiao Desktop 的个人用户
**我想要** 从官方发布物安装一个可以独立启动的桌面应用
**以便** 不必先打开浏览器或记住网页地址就能进入自己的桌面

## 范围边界

### In Scope

- macOS 与 Windows 的官方安装包、目标架构、版本号、发布来源和完整性信息。
- 在受支持的干净设备上安装、取消安装和重试安装。
- 安装后从操作系统的应用入口启动独立窗口，关闭进程后再次启动仍能进入 Aiao Desktop 外壳。
- 首次启动不依赖用户预装 Node.js、pnpm、开发工具或单独打开浏览器。
- 核心桌面外壳和已随安装版交付的本地资源在没有网络时可以启动；需要网络的远程内容继续显示真实的联网边界。
- 首次启动需要的操作系统权限、网络访问和本地数据权限有可读说明，并按最小范围配置。

### Out of Scope

- 浏览器工作区迁移、安装版数据目录的完整契约和跨来源导入，见 [ADESK-US-011](ADESK-US-011-tauri-local-workspace-migration.md)。
- 安装版升级、回退、卸载后的数据保留与删除，见 [ADESK-US-012](ADESK-US-012-tauri-update-and-uninstall.md)。
- Linux、移动端、Electron 和通过应用市场安装第三方 Web 应用。
- 系统级全局快捷键、托盘常驻、文件关联、开机启动和原生通知等额外集成。
- 后台自动更新、企业分发和用户自定义安装源。

## 验收标准

| #   | 前置条件                       | 操作                                       | 预期结果                                                                                      | 状态 |
| --- | ------------------------------ | ------------------------------------------ | --------------------------------------------------------------------------------------------- | ---- |
| 1   | 生成一个候选发布版本           | 查看官方发布物                             | 能识别支持的操作系统、架构、版本、来源和完整性校验信息；不支持的组合有明确说明                | ⬜   |
| 2   | macOS 或 Windows 干净设备      | 运行对应安装包并完成安装                   | 不需要浏览器、Node.js 或 pnpm；安装完成后系统应用入口出现 Aiao Desktop，且没有半安装记录      | ⬜   |
| 3   | 安装成功且设备暂时没有网络     | 启动 Aiao Desktop                          | 出现独立应用窗口并进入桌面外壳；核心本地资源可用；远程内容按联网状态显示，不伪造已加载        | ⬜   |
| 4   | Aiao Desktop 已运行            | 关闭应用进程后再次启动                     | 应用可以重新启动并进入同一安装版；启动失败时显示可操作的错误信息，不静默切换到浏览器版        | ⬜   |
| 5   | 安装、首次启动或资源初始化中断 | 重新运行安装包或启动应用                   | 不把未完成的安装或初始化标记为可用版本；用户可以重试，已有可用版本和本地数据不被清除          | ⬜   |
| 6   | 查看安装版的权限与隐私说明     | 检查首次启动和运行时权限                   | 只申请已声明的能力；拒绝或不可用时说明受影响的功能和恢复路径，不授予未声明的 shell 或全盘权限 | ⬜   |
| 7   | 实现完成                       | 在 macOS 与 Windows 真实设备上运行安装冒烟 | 安装、启动、离线启动、退出重开和失败重试均有对应设备证据；浏览器 e2e 结果不能代替安装验收     | ⬜   |

## 验收证据

2026-12-02 在 macOS 27.2.1 的系统 WKWebView 中，通过回环 HTTP 和 `tauri://localhost` 分别加载同一份正式网页。两个来源都能在 Finder 新建文件夹并改名，退出宿主后重开能够读回。自定义协议缺少终端所需的 `SharedArrayBuffer`。安装包、签名与 macOS / Windows 安装冒烟待验收。[回环 HTTP 结果](../../evidence/2026-12-02/native-wk-desktop.json) · [自定义协议结果](../../evidence/2026-12-02/native-wk-desktop-custom-scheme.json)

同日将上述正式构建打入 Tauri 调试 `.app`，从应用包启动两次。首次启动在 Finder 创建 `Native Tauri Probe`，第二次进程启动后读回，两个进程均以 0 退出。实测 Tauri 2.12.5、CLI 2.12.6、macOS arm64。正式签名、公证和 Windows 实机安装继续验收。[Tauri 应用包实测](../../evidence/2026-12-02/native-tauri-app-launch.json)

仓库的 `aiao-desktop-tauri:tauri-candidate` 已生成 macOS arm64 `.app`。从包启动后在 Finder 新建文件夹，退出后重开并从 Dock 打开 Finder，文件夹仍可读。记录含包标识、版本和二进制摘要。正式签名、离线与中断恢复和 Windows 真实设备验收仍缺。见 [仓库候选包实测](../../evidence/2026-12-02/tauri-product-candidate.json) 和 [构建与权限说明](../../../apps/tauri/README.md)。

## 技术笔记

- 使用 Tauri 2 作为桌面宿主，前端复用 `aiao-desktop/apps/web` 的产品界面和共享运行时，避免为安装版复制一套桌面业务逻辑。
- 宿主权限通过 Tauri capabilities 明确声明，CSP、IPC 命令和本地资源边界在安装版单独验收。
- 安装包构建、签名或校验、真实设备启动和浏览器正式构建属于不同证据层，不能互相替代。
- 具体安装包格式、签名主体、支持架构和构建 target 在实现计划中冻结，并回填到 AC#1 的证据。

## 实现文件

- `aiao-desktop/apps/tauri/` — Tauri 候选宿主、打包目标与配置测试
- `aiao-desktop/apps/web/` — 共享前端构建产物与安装版接线
- `aiao-desktop/apps/e2e/` — 浏览器行为回归；安装版另建真实设备 smoke 入口
- `aiao-desktop/requirements/` — 安装版范围、平台矩阵和验收证据

## References

- [ADESK-EPIC-005](../../epics/ADESK-EPIC-005.md)
- [Tauri 适配器平台故事](../../../../requirements/stories/adapter/US-210-tauri-sqlite-local-database.md)
