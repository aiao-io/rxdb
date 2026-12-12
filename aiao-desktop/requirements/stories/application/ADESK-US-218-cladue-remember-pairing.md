---
id: ADESK-US-218
title: cladue 记住配对
status: Done
priority: Medium
epic: ADESK-EPIC-006
created: 2026-12-08
updated: 2026-12-09
tags: [application, claude, coding, pairing]
dependsOn: [ADESK-US-217]
capabilities: []
---

# 用户故事：cladue 记住配对

## 作为/我想要/以便

**作为** 使用 cladue 的桌面用户
**我想要** 在本机网关配对成功后记住配对码，下次打开 cladue 窗口自动重配对并连接，直到我显式断开连接
**以便** 不用每次打开都输入配对码，同时会话凭据仍保持限时、内存态与可撤销。

## 范围边界

### In Scope

- 回环网关配对成功后，把配对码写入本地库（Preferences 键 `cladue.pairing.v1`），不进入桌面备份（[D-31](../../decisions.md#d-31远程网关的授权边界)）。直接填写本机端口和通过「设置 → 远程目标」登记的回环网关都支持。
- 按本机端口记住成功配对的运行时，重复连接更新该端口的记录。退出应用保留记录，设置页可直接连接已保存的运行时。
- 下次打开 cladue 窗口（或刷新页面）时，自动用最近记住的配对码连接。已登记的回环网关需要匹配原登记 ID、来源及编码授权，不能降级为无登记的本机端口连接。一次性配对码不能重复使用。
- 网关未运行（unreachable）时保留记住的记录，显示可操作提示与重试入口。
- 配对被拒（401，如操作者更换或作废了配对码）时清除记住的记录，回到输码连接界面并提示重新输入。
- 显式「断开连接」清除当前回环网关的记录，不影响其他记录。
- 开始卡片与设置弹窗的工作区卡片显示「已记住配对码，将自动连接」状态。
- 界面中英双语；键盘等效不受影响。

### Out of Scope

- 异机网关（例如局域网机器）配对码的记住：跨机阶段 B 未验收，异机目标每次仍要输码。
- 会话凭据（session token）的持久化与有效期延长：D-31 维持「限时、可立即撤销」，token 仍只存内存。
- 跨设备 / 跨浏览器同步记住的记录。
- 记住记录的手动编辑界面（只提供断开即忘记的清除路径）。

## 验收标准

| #   | 前置条件                           | 操作                                                           | 预期结果                                                             | 状态 |
| --- | ---------------------------------- | -------------------------------------------------------------- | -------------------------------------------------------------------- | ---- |
| 1   | 本机网关未连接                     | 直接填写本机端口，或选择已登记的回环网关，输入固定配对码并连接 | 连接建立；配对码写入本地库 Preferences 键 `cladue.pairing.v1`        | ✅   |
| 2   | 上次已记住本机网关配对码           | 重新打开 cladue 窗口（或刷新页面）                             | 无需再输入配对码，自动配对并连接成功；已登记网关保留原登记身份和授权 | ✅   |
| 3   | 已记住本机网关，网关未运行         | 打开 cladue 窗口                                               | 显示可操作提示（网关未运行与重试入口），记住的记录保留               | ✅   |
| 4   | 已记住的本机网关更换或作废了配对码 | 自动连接被拒（401）                                            | 记住的记录被清除，回到输码连接界面并提示重新输入                     | ✅   |
| 5   | 已连接本机网关（含记住状态）       | 在设置弹窗点「断开连接」                                       | 连接断开且记住的配对码同时清除；下次打开回到输码连接                 | ✅   |
| 6   | 已记住本机网关，未连接             | 手动输入新的配对码连接（同一或另一本机网关）                   | 连接成功后更新该端口的记录并设为最近使用                             | ✅   |
| 7   | 存在已登记的异机网关且曾配对成功   | 关闭并重新打开 cladue                                          | 异机网关不自动连接，仍显示项目选择与配对码输入                       | ✅   |
| 8   | 已记住本机网关配对码               | 制作完整桌面备份并检查归档内容                                 | 备份归档不含该配对码记录，恢复备份后也不还原它                       | ✅   |
| 9   | 已记住本机网关，未连接             | 查看开始卡片或设置弹窗的工作区卡片                             | 显示「已记住配对码，将自动连接」状态说明                             | ✅   |
| 10  | 系统语言为中文（或英文）           | 查看记住状态提示与配对错误提示                                 | 中文系统显示中文文案，英文系统显示英文文案                           | ✅   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

配对与备份验证：前端单测 `cladue-pairing.spec.ts`、`coding-session.spec.ts`、`coding-settings.spec.ts` 覆盖读取旧记录、按登记 ID 和来源恢复、授权变化、401 与不可达、复用连接不误记、退出保留和断开清除。`desktop-backup.spec.ts` 验证备份时按键摘除配对记录、连同变更日志中该行历史事件一起摘除、失败时写回及错误处理。备份解包的浏览器验收由冒烟 `backup-storage` 组的 `excludesCladuePairing` / `restoreOmitsCladuePairing` 检查项完成：导出归档不含配对键文本，恢复备份后库中无该记录。

## 技术笔记

- 持久化对象只有配对码，不是会话凭据：`gateway/pairing.mjs` 的 1 小时 session token 与前端 `GatewayTransport` 的 token 仍只存内存，不落盘；D-31 的会话凭据模型不变。
- 存储：`CladuePairing` 使用 `cladue.pairing.v1`，按本机端口或登记 ID 和来源保存 8–64 位配对码，兼容旧版单条与多端口记录，不保存异机网关。
- 自动连接：打开 cladue 时读取最近一次已验证的记录；直接本机端口沿用 `connect`，已登记回环来源在核对权限后沿用登记连接路径。401 清除对应记录；网关不可达保留并允许重试。
- 记住/清除只认连接自己的生命周期：每次 join 的监听器闭包消费本次本机尝试的码（ready 帧成功才写），401 只清本机连接的记录，取消、失败、断开或换连远程都不会让未验证的码落到库里。
- 复用已有 transport 的 ready 是重放，不能作为配对码通过验证的依据。
- 断开即忘记：应用设置和远程目标面板都只清除当前已连接回环网关的记录；退出和关闭窗口不清除记录。
- 接线：`CODING_SESSION` 工厂在 root 注入器，配对记录器由 cladue 或远程目标面板用 `attachPairing` 绑定。两处委托同一个 Preferences，自动连接以「已连接或连接中」为守卫避免互拆。
- 备份排除：`desktop-backup.ts` 快照前摘除该 Preferences 键、快照后写回；写回失败时报错说明需要重新配对；快照与写回同时失败时备份错误优先传播、写回失败记录到控制台。

## 验收证据

- `gateway/browser/coding-models.spec.mjs` 验证正式构建在退出或页面刷新后自动连接；覆盖直接填写端口、通过设置登记并配对回环网关和断开即忘记。切换已保存端口会重新读取模型目录。
- `cladue-pairing.spec.ts` 验证兼容旧版记录，区分本机端口和已登记的回环网关，撤销只影响该网关。

## 实现文件

- `aiao-desktop/apps/web/src/app/services/cladue-pairing.ts`（新建，含 spec）
- `aiao-desktop/apps/web/src/app/apps/coding/coding-session.ts` / `coding.ts` / `coding.html` / `coding-settings.ts`
- `aiao-desktop/apps/web/src/app/services/desktop-backup.ts`（快照摘除/写回；归档格式本身不变）
- `aiao-desktop/apps/web/src/app/i18n/coding-catalog.ts` / `messages-zh.ts` / `messages-en.ts`
- `aiao-desktop/apps/web/src/app/apps/settings/panes/remote-target-pane.ts`（设置内配对、断开）
- `aiao-desktop/gateway/browser/coding-models.spec.mjs`（浏览器冒烟）

## References

- 界面与连接能力依赖 [ADESK-US-213 远程编码客户端](ADESK-US-213-remote-coding-client.md) 已交付的阶段 A；本故事的验收不继承其阶段 B（跨机）验收，故不列为硬依赖。
- [ADESK-US-217 cladue 设置与退出](ADESK-US-217-cladue-settings-and-quit.md)
- [D-31 远程网关的授权边界](../../decisions.md#d-31远程网关的授权边界)
- [D-33 cladue 记住本机配对码](../../decisions.md#d-33cladue-记住本机配对码)
