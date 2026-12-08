---
id: ADESK-US-218
title: cladue 记住配对
status: Backlog
priority: Medium
epic: ADESK-EPIC-006
created: 2026-12-08
updated: 2026-12-08
tags: [application, claude, coding, pairing]
dependsOn: [ADESK-US-213, ADESK-US-217]
capabilities: []
---

# 用户故事：cladue 记住配对

## 作为/我想要/以便

**作为** 使用 cladue 的桌面用户
**我想要** 在本机网关配对成功后记住配对码，下次打开 cladue 窗口自动重配对并连接，直到我显式断开连接
**以便** 不用每次打开都输入配对码，同时会话凭据仍保持限时、内存态与可撤销。

## 范围边界

### In Scope

- 配对成功后，把本机网关（回环或本机地址）的配对码按网关地址写入本地库（Preferences 键 `cladue.pairing.v1`），该记录排除出桌面备份归档（[D-31](../../decisions.md#d-31远程网关的授权边界) 的「固定码不得进入桌面备份」）。
- 只记最近一次成功配对的本机网关；新的成功配对替换旧记录。
- 下次打开 cladue 窗口（或刷新页面）时，存在记住的记录则自动用其中的端口与配对码发起配对连接，不需要任何点击。
- 网关未运行（unreachable）时保留记住的记录，显示可操作提示与重试入口。
- 配对被拒（401，如操作者更换或作废了配对码）时清除记住的记录，回到输码连接界面并提示重新输入。
- 显式「断开连接」（设置弹窗或侧栏）同时清除记住的记录，下次打开回到输码连接。
- 开始卡片与设置弹窗的工作区卡片显示「已记住配对码，将自动连接」状态。
- 界面中英双语；键盘等效不受影响。

### Out of Scope

- 远程目标（局域网机器）配对码的记住：跨机阶段 B 未验收，泄露面更大，远程目标每次仍要输码（候选后续阶段）。
- 会话凭据（session token）的持久化与有效期延长：D-31 维持「限时、可立即撤销」，token 仍只存内存。
- 多个本机网关同时记住；跨设备 / 跨浏览器同步记住的记录。
- 记住记录的手动编辑界面（只提供断开即忘记的清除路径）。

## 验收标准

| #   | 前置条件                                    | 操作                                           | 预期结果                                                                                     | 状态 |
| --- | ------------------------------------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------- | ---- |
| 1   | 本机网关未连接                              | 在开始卡片或设置弹窗输入端口与配对码并连接成功 | 连接建立；该网关（回环/本机地址）的配对码按地址写入本地库 Preferences 键 `cladue.pairing.v1` | ⬜   |
| 2   | 上次已记住本机网关配对码，cladue 窗口已关闭 | 重新打开 cladue 窗口（或刷新页面）             | 无需任何操作，自动用记住的配对码完成配对并连接成功                                           | ⬜   |
| 3   | 已记住本机网关，网关未运行                  | 打开 cladue 窗口                               | 显示可操作提示（网关未运行与重试入口），记住的记录保留                                       | ⬜   |
| 4   | 已记住的本机网关更换或作废了配对码          | 自动连接被拒（401）                            | 记住的记录被清除，回到输码连接界面并提示重新输入                                             | ⬜   |
| 5   | 已连接本机网关（含记住状态）                | 在设置弹窗点「断开连接」                       | 连接断开且记住的配对码同时清除；下次打开回到输码连接                                         | ⬜   |
| 6   | 已记住本机网关，未连接                      | 手动输入新的配对码连接（同一或另一本机网关）   | 连接成功后新的配对码替换旧的记住记录                                                         | ⬜   |
| 7   | 存在已登记的远程目标且曾配对成功            | 关闭并重新打开 cladue                          | 远程目标不自动连接，仍显示项目选择与配对码输入                                               | ⬜   |
| 8   | 已记住本机网关配对码                        | 制作完整桌面备份并检查归档内容                 | 备份归档不含该配对码记录，恢复备份后也不还原它                                               | ⬜   |
| 9   | 已记住本机网关，未连接                      | 查看开始卡片或设置弹窗的工作区卡片             | 显示「已记住配对码，将自动连接」状态说明                                                     | ⬜   |
| 10  | 系统语言为中文（或英文）                    | 查看记住状态提示与配对错误提示                 | 中文系统显示中文文案，英文系统显示英文文案                                                   | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据（计划）：前端单测 `cladue-pairing.spec.ts`（记住、自动连接、401 清除、断开即忘记、替换）；`coding-session.spec.ts`（打开自动连接、网关未运行提示、断开清除）；备份归档单测断言归档不含该 Preferences 键且恢复不还原；冒烟 `apps/e2e/src/groups/` 对应检查项（打开自动连接、断开即忘记、备份解包不含配对码）；正式构建浏览器冒烟加真实本机网关人工回归。

## 技术笔记

- 持久化对象只有配对码，不是会话凭据：`gateway/pairing.mjs` 的 1 小时 session token 与前端 `GatewayTransport` 的 token 仍只存内存，不落盘；D-31 的会话凭据模型不变。
- 存储：新建 `CladuePairing` 服务（参照 `remote-targets.ts` 的 Preferences 键模式），键 `cladue.pairing.v1`，值含网关 origin 与端口；只接受回环/本机地址（`127.0.0.1`、`localhost`、`[::1]` 等），远程目标地址不写。
- 自动连接：`CodingSession` 在未连接初始化时读取记住的记录，走现有 `connect(port, code)` 路径；401 → 清记录 + 提示重新输入；unreachable → 保留记录 + 可操作提示（沿用现有 `reconnect` 入口）。
- 断开即忘记：`CodingSession.disconnect()` 同时清除记住的记录。
- 备份排除：`data/desktop-backup-archive.ts` 编码处过滤该 Preferences 键，解码/恢复时不还原。
- 只记最近一次成功配对的本机网关；新配对成功即替换。

## 实现文件

- `aiao-desktop/apps/web/src/app/services/cladue-pairing.ts`（新建，含 spec）
- `aiao-desktop/apps/web/src/app/apps/coding/coding-session.ts` / `coding.ts` / `coding.html` / `coding-settings.ts`
- `aiao-desktop/apps/web/src/app/services/desktop-backup.ts` / `data/desktop-backup-archive.ts`
- `aiao-desktop/apps/web/src/app/i18n/coding-catalog.ts` / `messages-zh.ts` / `messages-en.ts`
- `aiao-desktop/apps/e2e/src/groups/`（冒烟检查项）
- `aiao-desktop/gateway/pairing.mjs`（仅当 401 语义需要区分时）

## References

- [ADESK-US-213 远程编码客户端](ADESK-US-213-remote-coding-client.md)
- [ADESK-US-217 cladue 设置与退出](ADESK-US-217-cladue-settings-and-quit.md)
- [D-31 远程网关的授权边界](../../decisions.md#d-31远程网关的授权边界)
- [D-33 cladue 记住本机配对码](../../decisions.md#d-33cladue-记住本机配对码)
