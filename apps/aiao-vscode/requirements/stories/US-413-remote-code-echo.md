---
id: US-413
title: 远程代码变更回显
status: Backlog
priority: High
epic: epic-003-ui-developer-tools
created: 2026-12-01
updated: 2026-12-01
tags: [aiao-vscode, remote, sync, workbench, orbit]
---

# 用户故事：远程代码变更回显

**作为** 在 Aiao Code 里工作的开发者
**我想要** 远程 Claude Code 改动的代码实时出现在我的文件树与编辑器里，与我的未保存内容互不破坏
**以便** 我直接在编辑器里看到并继续远程的修改，不用手动刷新或重新导入。

与桌面侧 [ADESK-US-214](../../../../aiao-desktop/requirements/stories/application/ADESK-US-214-working-tree-overlay-sync.md)（工作区未提交变更的 RxDB 同步与提交清理）配套实施：本故事承接 Aiao Code 一侧的变更注入与编辑边界，同步与清理语义以上述故事为准。可行性研究见桌面产品的 [远程编码客户端可行性研究](../../../../aiao-desktop/requirements/plans/remote-coding-client-feasibility.md)。

## 范围

- **变更注入**：桌面宿主（或 overlay 通道）把远程未提交变更推送给工作台。复用工作台既有侵入点 `WorkbenchSession.applyExternalFiles(files, removedPaths)`：与在途保存串行化、CAS 保存、保留未保存缓冲与打开标签；状态变化自动刷新文件树与已打开编辑器，UI 零改动。现调用方：导入文件夹、桌面文件导入、终端回写（`workbench-terminal.ts`）、Markdown 扩展写回。
- **推送通道**：第一期冻结协议形态「仓库 + 路径 + 版本 + 全内容」（增量 diff 保光标/撤销为二期）。首选通道复用工作台既有的远程宿主页模式（`runtime-host-frame.ts` 的 iframe + MessagePort 握手，Vivari/Nodepod 同款）：网关侧提供宿主页，工作台持 MessagePort 收 `change` 事件、按路径拉取内容——独立部署时同样成立，不依赖桌面嵌入。被桌面嵌入时经 Orbit 握手把远程目标连接信息传给工作台；Orbit 的 `workspace` 通道是纯请求/响应（60s 时限 + 全文件 base64），不适合实时推送，仅作小批量兜底。
- **编辑边界**：外部变更与本地未保存草稿同路径时明确裁决（保存 / 丢弃 / 保留双方），不静默覆盖；正被编辑的文件外部变更只落已保存快照、编辑缓冲保留。外部刷新后编辑器全量更新会丢光标与撤销栈，作为已知限制记入实现注释，不在本期承诺。
- **独立部署边界**：直接访问（不被桌面嵌入）时不宣称实时回显；行为与现状一致（变更只来自本地终端回写与导入）。

不在范围：双向合并编辑、光标与撤销历史在外部刷新后的保留（技术限制记入工作台实现注释，增量 diff 协议二期再议）、远程仓库的整体挂载与文件复制（复制走 [US-412](US-412-desktop-file-copy.md) 的显式路径，两个存储域保持独立）。

## 验收

| 行为                                                                 | 证据                                                                                                                                                                                          | 状态 |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 嵌入桌面时收到 `files-changed`，远程变更出现在文件树，内容与远程一致 | `session.ts` 单测（注入串行化、CAS、快照合并）；桌面侧 [ADESK-US-214](../../../../aiao-desktop/requirements/stories/application/ADESK-US-214-working-tree-overlay-sync.md) 的 AC#9 端到端验收 | ⬜   |
| 已打开编辑器的远程变更刷新，未保存缓冲保留                           | `session.ts` 单测；工作台 e2e                                                                                                                                                                 | ⬜   |
| 外部变更与本地未保存草稿同路径时给出裁决提示，拒绝后不覆盖任何一侧   | `session.ts` 单测；工作台 e2e                                                                                                                                                                 | ⬜   |
| 直接访问（非嵌入）行为不变                                           | 工作台 e2e 回归（`workbench.config.ts`）                                                                                                                                                      | ⬜   |
| 原有工作台行为不回归                                                 | `aiao-vscode:test` 全量                                                                                                                                                                       | ⬜   |

## 实现文件

- `apps/aiao-vscode/src/workbench/session.ts` — `applyExternalFiles` 的注入语义与冲突裁决（现有侵入点）。
- `apps/aiao-vscode/src/workbench/mount.ts` — 变更订阅与编辑器刷新接线。
- `apps/aiao-vscode/src/workbench/terminal/runtime-host-frame.ts` — 复用其 iframe + MessagePort 握手模式接入远程 overlay 宿主页。
- `apps/aiao-vscode/src/app/orbit-embedding.ts` — 嵌入握手处取得远程目标连接信息（与 [US-410](US-410-desktop-embedding.md) 同一接入点）。
