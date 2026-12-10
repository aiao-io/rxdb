---
id: ADESK-US-217
title: cladue 设置与退出
status: Done
priority: High
epic: ADESK-EPIC-006
created: 2026-12-08
updated: 2026-12-09
tags: [application, claude, coding, settings, quit]
dependsOn: []
capabilities: []
---

# 用户故事：cladue 设置与退出

## 作为/我想要/以便

**作为** 使用 cladue 的桌面用户
**我想要** 从侧栏左下角的设置图标打开与官方 Claude 桌面一致的设置弹窗，在其中配置本机与远程项目（工作区），并可以断开连接、退出应用；选择项目的界面只负责从已配置的项目里挑选与连接
**以便** 项目配置集中在一处管理，选择界面保持简单，退出入口明确且不会误触断开连接。

## 范围边界

### In Scope

- 侧栏左下角原「断开连接」图标换成设置齿轮，任意连接状态下都可打开（[D-32](../../decisions.md#d-32cladue-设置弹窗与退出)）。
- 设置以应用内弹出框呈现：遮罩加居中白色面板，右上角关闭按钮，Esc 关闭，关闭后焦点回到齿轮。
- 弹窗含「工作区」分区：本地项目卡（本机网关：连接状态、端口、配对码连接与断开）与远程项目区（内嵌系统设置同款远程目标配置组件，读写同一份登记数据）。
- 连接后可在聊天输入框右下角或「设置 → 模型」选择模型和思考强度（Effort）。目录由网关读取，两处同步生效值，选择在下一条消息生效。列表读取失败时可重试。未连接时设置页显示提示。工作区卡片在网关报告 `worktreePath` 时显示任务工作树路径与范围说明。
- 弹窗含「退出」分区：「退出应用」断开网关连接并关闭 cladue 窗口；会话列表与记录保留在本机库，重开仍可见。
- 选择项目界面（未连接时的开始卡片）只保留项目选择与连接，移除内联的远程目标管理入口；底部环境信息里的管理入口改指设置弹窗。
- cladue 浅色模式内容区为不透明纯白背景（rgb(255, 255, 255)）。
- 界面中英双语；键盘等效：齿轮可聚焦、弹窗内 Tab 可达、Esc 关闭、关闭后焦点回到齿轮。

### Out of Scope

- 迁移或删除系统设置里的远程目标分区（保留：terminal / overlay 等其他能力仍从系统设置管理）。
- 设置弹窗内的账号、外观等系统设置分区。
- 退出时对未完成任务的自定义确认：窗口关闭确认由窗口管理器统一协商。

## 验收标准

| #   | 前置条件                           | 操作                                         | 预期结果                                                               | 状态 |
| --- | ---------------------------------- | -------------------------------------------- | ---------------------------------------------------------------------- | ---- |
| 1   | cladue 窗口已打开（未连接）        | 查看侧栏左下角                               | 显示设置齿轮按钮，不显示断开连接图标                                   | ✅   |
| 2   | 同上                               | 点击齿轮                                     | 弹出模态设置弹窗，工作区（本地项目、远程项目）与退出分区可见           | ✅   |
| 3   | 设置弹窗打开                       | 按 Esc 或点关闭按钮                          | 弹窗关闭，焦点回到齿轮按钮                                             | ✅   |
| 4   | 设置弹窗打开，未连接               | 在本地项目卡输入端口与配对码连接             | 行为与开始卡片一致，成功后状态显示已连接                               | ✅   |
| 5   | 已连接本机网关                     | 在设置弹窗点「断开连接」                     | 断开连接，状态回到未连接                                               | ✅   |
| 6   | 设置弹窗打开                       | 在远程项目区登记或配对远程目标               | 与系统设置远程目标分区读写同一份数据，操作即时生效                     | ✅   |
| 7   | cladue 窗口已打开（任意状态）      | 在设置弹窗点「退出应用」                     | 断开网关连接并关闭窗口；重新打开后会话列表仍可见                       | ✅   |
| 8   | 未连接状态                         | 查看开始卡片                                 | 只保留项目选择与连接；不再有内联管理入口，管理入口指向设置弹窗         | ✅   |
| 9   | 浅色模式                           | 打开 cladue                                  | 内容区背景为不透明纯白 rgb(255, 255, 255)                              | ✅   |
| 10  | 系统语言为中文                     | 查看齿轮与设置弹窗                           | 齿轮、弹窗标题、分区与按钮全部为中文文案                               | ✅   |
| 11  | 设置弹窗打开，未连接               | 查看「模型」分区                             | 显示「连接网关后可以选择模型与思考强度」提示，无下拉框                 | ✅   |
| 12  | 已连接报告 `settings` 白名单的网关 | 查看「模型」分区并选择模型与强度             | 下拉框按白名单渲染（含「默认」），选择后发送 `settings` 帧并回显生效值 | ✅   |
| 13  | 已连接配置了任务工作树的网关       | 查看工作区卡片                               | 显示「任务工作树」路径与「任务涉及的项目文本…」范围说明                | ✅   |
| 14  | 已连接支持模型目录的网关           | 在输入框旁读取目录、选择模型与 Effort 后续聊 | 显示供应商模型与对应档位，续聊请求使用新的模型和 Effort                | ✅   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：单测 `aiao-desktop/apps/web/src/app/apps/coding/coding-settings.spec.ts`（弹窗结构、返回、本地连接 / 断开、远程切换、退出、模型与强度下拉框、工作树路径）与 `coding-session.spec.ts`（`ready` / `settings_changed` 帧解析与白名单选择）；网关 `operator-config.spec.mjs` / `turn-channel.spec.mjs`（白名单解析与校验、SDK 透传）；`aiao-desktop/gateway/browser/coding-models.spec.mjs` 验证目录重试与实际续聊请求，冒烟 `a11y.codingModels` 验证按键和读屏结构。`aiao-desktop/apps/e2e/src/groups/language.mjs` 的 `lazyHelpAndCoding` 检查项（齿轮打开弹窗、工作区与退出可见、关闭回到会话、白色背景）。

## 技术笔记

- 设置弹窗是 `app-coding-settings` 组件（`apps/coding/coding-settings.ts`）：宿主为覆盖层（`position: absolute; inset: 0`，相对 `.cladue` 定位），面板 `role="dialog" aria-modal="true"`，Esc 经宿主 keydown 关闭；`coding.ts` 的 `settingsVisible` 信号控制开合，关闭后 `afterNextRender` 把焦点还给齿轮。
- `CodingModelControls` 在输入框和设置共用。`CodingSession` 配对或选择项目后读取目录，使用 `settings` 请求更新，按 `settings_changed` 渲染网关确认值。`coding-models.mjs` 读取供应商目录并约束 Effort，`AIAO_CODING_MODELS` 只筛选接口返回的模型。模型选择器显示请求服务目录中的原始模型 ID。`turn-channel.mjs` 在开始回合时将选择传给 SDK。
- 远程项目配置直接复用 `RemoteTargetPane`（`apps/settings/panes/remote-target-pane.ts`），登记数据仍是系统级 `RemoteTargets`（Preferences 键 `remote.targets.v1`），系统设置分区不动。
- 本地项目卡未连接时提供端口 + 配对码并调 `CodingSession.connect`；已连远程目标时走 `switchEnvironment`，与开始卡片同一套连接逻辑。
- 退出应用 = `CodingSession.disconnect()` + `WindowManager.close(window.id)`，关闭确认由窗口管理器统一协商。
- 浅色背景：`coding.scss` 的 `--surface` 浅色值改为 `#ffffff`（原 `#faf9f5`）。

## 实现文件

- `aiao-desktop/apps/web/src/app/apps/coding/coding-settings.ts` / `.html` / `.scss` / `.spec.ts`
- `aiao-desktop/apps/web/src/app/apps/coding/coding.ts` / `coding.html` / `coding.scss`
- `aiao-desktop/apps/web/src/app/apps/coding/coding-session.ts` / `coding-session.spec.ts`
- `aiao-desktop/apps/web/src/app/i18n/coding-catalog.ts`
- `aiao-desktop/gateway/operator-config.mjs`（`codingChoices`）/ `operator-config.spec.mjs` / `operator-cli.mjs` / `operator.mjs` / `chat-socket.mjs` / `turn-channel.mjs` / `text-turn.mjs` / `coding-worktree.mjs` / `turn-channel.spec.mjs` / `chat-socket.spec.mjs`
- `aiao-desktop/gateway/README.md`
- `aiao-desktop/apps/e2e/src/groups/language.mjs`

## References

- 界面与连接能力依赖 [ADESK-US-213 远程编码客户端](ADESK-US-213-remote-coding-client.md) 已交付的阶段 A；本故事的验收不继承其阶段 B（跨机）验收，故不列为硬依赖。
- [D-32 cladue 设置弹窗与退出](../../decisions.md#d-32cladue-设置弹窗与退出)
