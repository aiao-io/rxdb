---
id: US-413
title: 远程代码变更回显
status: In Progress
priority: High
epic: epic-003-ui-developer-tools
created: 2026-12-01
updated: 2026-12-05
tags: [aiao-vscode, remote, sync, workbench, orbit]
---

# 用户故事：远程代码变更回显

**作为** 在 Aiao Code 里工作的开发者
**我想要** 远程 Claude Code 改动的代码实时出现在我的文件树与编辑器里，与我的未保存内容互不破坏
**以便** 我直接在编辑器里看到并继续远程的修改，不用手动刷新或重新导入。

与桌面侧 [ADESK-US-214](../../../../aiao-desktop/requirements/stories/application/ADESK-US-214-working-tree-overlay-sync.md)（工作区未提交变更回显与提交清理）配套实施：本故事承接 Aiao Code 一侧的变更注入与编辑边界，同步与清理语义以上述故事为准；两故事与 214 阶段 C 同一交付批次联合关闭（本故事用假 overlay 通道独立验收，真实端到端证据只在 214 的 AC#9）。可行性研究见桌面产品的 [远程编码客户端可行性研究](../../../../aiao-desktop/requirements/plans/remote-coding-client-feasibility.md)。

## 范围

- **变更注入**：远程未提交变更经通道注入工作台。复用既有侵入点 `WorkbenchSession.applyExternalFiles(files, removedPaths)`：与在途保存串行化、CAS 保存、保留未保存缓冲与打开标签；文件树与已打开编辑器的刷新零改动（裁决提示为新增 UI）。现调用方三处：桌面文件导入（`mount.ts`）、终端回写（`workbench-terminal.ts`）、Markdown 扩展二进制写回（`mount.ts`）——三者保持既有语义不动。
- **回显目标会话资格**：v1 仅限两类会话——workbench 自有 OPFS git 项目，与嵌入桌面的工作区绑定会话。github: 虚拟仓库会话（[US-406](US-406-github-remote-repositories.md)，提交直写 GitHub API、不推进远程机器 HEAD）不在 v1 范围，声明不支持。
- **注入落点**：按会话类型明确——OPFS 项目会话注入工作台自有项目存储；嵌入桌面的工作区绑定会话经 `desktopWorkspaceBackend.save`（workspace 协议 save 操作）写入桌面侧仓库工作树，出现在 GitHub 工作台 SCM 与 Aiao Code git 面板、可被本地暂存与提交；桌面文件夹绑定会话不接收注入，除非经用户显式确认后写入（落点边界对 [D-25](../../../../aiao-desktop/requirements/decisions.md#d-25aiao-code-显式文件复制与嵌入边界)「显式复制、独立存储域」的扩展见 [D-30](../../../../aiao-desktop/requirements/decisions.md#d-30远程编码客户端的目标形态)）。
- **推送通道**：第一期冻结协议形态「仓库 + 路径 + 版本 + 全内容」（增量 diff 保光标/撤销为二期）。首选通道复用工作台既有的远程宿主页模式（`runtime-host-frame.ts` 的 iframe + MessagePort 握手，Vivari/Nodepod 同款）：网关侧提供宿主页，工作台持 MessagePort 收 `change` 事件、按路径拉取内容；连接建立时先按「仓库 + 路径 + 版本」拉当前 overlay 全量（批量注入）再注册 watch，重载与切项目后的重放责任由工作台重连触发。被桌面嵌入时经 Orbit 握手把远程目标连接信息传给工作台；Orbit 现有 `workspace` 通道是纯请求/响应（60s 时限 + 全文件 base64）且无 overlay 操作与宿主推送，兜底通道待立项（新增 Orbit overlay 通道或宿主 → 工作台推送，归属与 D-18 能力清单变更、D-11 向后兼容评估一并立项）。
- **编辑边界**：外部变更与本地未保存草稿同路径时按冲突模式裁决。`applyExternalFiles` 增加冲突模式参数：既有三路（桌面文件导入、终端回写、Markdown 写回）保持 `merge` 语义（缓冲保留、已保存快照接受外部内容，[US-408](US-408-browser-terminal.md) 契约不变）；远程回显通道用新增的 `adjudicate` 模式（保存 / 丢弃 / 保留双方提示），不静默覆盖。正被编辑的文件外部变更只落已保存快照、编辑缓冲保留。外部刷新后 Monaco 编辑器全量更新会丢光标与撤销栈（默认 CodeMirror 已做最小差量更新），作为已知限制记入实现注释，不在本期承诺。
- **独立部署边界**：通道机制与部署形态无关，但 v1 仅在嵌入桌面（或显式配置网关源的部署）激活；直接访问不激活时行为与现状一致（变更只来自本地终端回写与导入）。

v1 只接收远程变更；本地冲突裁决不向远程写文件。

不在范围：双向合并编辑、光标与撤销历史在外部刷新后的保留（技术限制记入工作台实现注释，增量 diff 协议二期再议）、远程仓库的整体挂载与文件复制（复制走 [US-412](US-412-desktop-file-copy.md) 的显式路径，两个存储域保持独立）、github: 虚拟仓库会话的回显（见会话资格）。

## 验收

| 行为                                                                                                                                                                                                                                                                                                                                                         | 证据                                                                                                                                                                                                                           | 状态 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- |
| 收到 `change` 事件后远程变更出现在文件树与已打开编辑器，内容与推送一致（用假 overlay 通道独立验收，真实端到端在 214 的 AC#9）                                                                                                                                                                                                                                | `session.ts` 单测（注入串行化、CAS、快照合并）；[Chromium + OPFS 实测](../../../../aiao-desktop/requirements/evidence/2026-12-05/aiao-code-fake-overlay-project-switch.json)：增量更新正文、新增文件可打开、删除后从树移除。   | ✅   |
| 连接建立先按「仓库 + 路径 + 版本」拉全量再注册 watch；重载与切项目后重放一致                                                                                                                                                                                                                                                                                 | 网关来源协议单测校验仓库与快照游标；[Chromium + OPFS 实测](../../../../aiao-desktop/requirements/evidence/2026-12-05/aiao-code-fake-overlay-project-switch.json)：首连、重载、切换项目及切回均先重放再订阅。                   | ✅   |
| 已打开编辑器的远程变更刷新，未保存缓冲保留（`merge` 语义；[US-408](US-408-browser-terminal.md) 契约保持，`session.spec.ts` 既有断言不回退）                                                                                                                                                                                                                  | `session.ts` 单测；工作台 e2e                                                                                                                                                                                                  | ⚠️   |
| `adjudicate` 模式下外部变更与本地未保存草稿同路径时给出裁决提示，拒绝后不覆盖任何一侧                                                                                                                                                                                                                                                                        | `session.ts` 单测（新模式）；工作台 e2e                                                                                                                                                                                        | ✅   |
| 注入落点按会话类型生效：OPFS 项目进自有存储；工作区绑定会话进桌面侧工作树并出现在 SCM/git 面板；文件夹绑定会话不接收注入（未显式确认时）                                                                                                                                                                                                                     | `desktop-workspace.ts`/`session.ts` 单测；桌面侧 [ADESK-US-214](../../../../aiao-desktop/requirements/stories/application/ADESK-US-214-working-tree-overlay-sync.md) AC#9 端到端                                               | ⚠️   |
| github: 虚拟仓库会话声明不支持回显，行为与现状一致                                                                                                                                                                                                                                                                                                           | 工作台 e2e（github 路由回归）                                                                                                                                                                                                  | ⚠️   |
| 变更推送（MessagePort `change` 事件）到已打开编辑器内容刷新完成（本机档）：P95 ≤ 300ms（单文件 ≤ 512KiB）。口径：起算点=事件到达工作台（`performance.now`）、终点=编辑器快照与推送内容一致；连续 30 次升序取第 95 百分位，离群值不剔除、网络中断样本单列不计入；阈值来源：预算（用户可感知上限），超过即失败；环境：本机 Chromium + 假通道夹具（版本记证据） | `session.ts` 单测 + 工作台 e2e 的延迟探针（[原始采样](../../../../aiao-desktop/requirements/evidence/2026-12-02/editor-remote-loopback.json)）                                                                                 | ✅   |
| 变更推送到已打开编辑器内容刷新完成（局域网档）：P95 ≤ 500ms。口径：起算点=网关推送 `change` 事件（网关时间戳）、终点=编辑器快照与推送内容一致（浏览器），跨机用 LAN 套件的时钟偏移校准折算（往返偏移估计，偏移上界记证据）；采样、阈值来源、超过即失败同本机档；环境：A/B 两机同局域网（机型与版本记证据）                                                   | 桌面网关接入后按 LAN 验收套件采样                                                                                                                                                                                              | ⚠️   |
| 直接访问（非嵌入、未配置网关源）行为不变                                                                                                                                                                                                                                                                                                                     | 当前正式构建在顶层 Chrome 访问：新建、编辑、预览、保存、Git 与重开 3/3；独立访问不注入 Orbit，嵌入边界单测 11/11。[证据](../../../../aiao-desktop/requirements/evidence/2026-12-05/aiao-code-standalone-overlay-boundary.json) | ✅   |
| 原有工作台行为不回归                                                                                                                                                                                                                                                                                                                                         | `aiao-vscode:test` 全量                                                                                                                                                                                                        | ✅   |

2026-12-02，Chromium 通过假 MessagePort 通道向真实 OPFS Git 和 CodeMirror 注入快照与增量。文件树出现新增文件，已打开编辑器更新内容。冲突对话框显示双方原文，键盘选择保留双方后仍能确认采用远程版本，重载继续显示已采纳内容。单测覆盖远程删除、原有 Git 工作树改动、切换项目时的迟到事件和旧订阅失效。保存、导入与终端回写的既有测试通过。

从工作台收到消息，到真实 Git 落库且编辑器显示结果的 30 次本机采样，P95 为 253.57 ms。桌面网关接入、局域网和不同工作区落点仍待验收。[Chromium 测试](../../src/benchmark/remote-worktree.browser.spec.ts) · [原始采样](../../../../aiao-desktop/requirements/evidence/2026-12-02/editor-remote-loopback.json)

同日补验断线追赶：重载后，同一配对能应用离线期间的新版本，不把上次已注入的版本误判为本地冲突。恢复记录只存配对标识、本地保存版本及路径；配对变化、本地修订变化或文件已暂存时不会据此覆盖本地文件。Chromium 回归与 1346 项单测通过，另一次 30 样本的本机 P95 为 165.13 ms。[重连采样](../../../../aiao-desktop/requirements/evidence/2026-12-02/editor-remote-reconnect.json)

2026-12-05 使用同一 MessagePort 入口重新验收本机延迟。负例证明旧探针在冲突保留草稿、编辑器未刷新时仍返回耗时；新探针在 CodeMirror 文稿快照命中本次推送正文时记录终点，冲突不产生样本。30 个连续样本 P95 **269.91 ms**，测试门槛 300 ms。该结果不替代网关发出变更至编辑器显示的局域网档。[正反证据](../../../../aiao-desktop/requirements/evidence/2026-12-05/aiao-code-editor-render-latency-recheck.json)。

2026-12-05 的真实 TLS 网关回环验证了两项修复：宿主页在完整组装后确认游标，票据续发不重建仍有效的连接。隔离候选和移植后的实际工作树各收齐 30 个网关发出至 CodeMirror 正文变化的关联样本，P95 分别为 **882.55 ms** 和 **899.73 ms**，均未达 500 ms。续票后实际工作树仍复用原连接，文件往返定向回归通过。合批 Web Git 读取后，实际产物同一取样方式得 P95 **522.52 ms**（30 次），仍未过线。以上均为本机回环，不是真实双机局域网。[贯通、续票与计时证据](../../../../aiao-desktop/requirements/evidence/2026-12-05/aiao-code-lan-editor-phase-trace.json) · [实机命令](../../../../aiao-desktop/requirements/plans/lan-acceptance-kit.md#单独取证us-413-编辑器局域网延迟)。

## 实现文件

- `apps/aiao-vscode/src/workbench/session.ts` — `applyExternalFiles` 增加冲突模式参数（`merge`/`adjudicate`）与注入语义；`path_collision` 错误文案参数化来源方名称（现硬编码「终端文件」）。
- `apps/aiao-vscode/src/workbench/mount.ts` — 变更订阅、初始全量与编辑器刷新接线。
- `apps/aiao-vscode/src/workbench/terminal/runtime-host-frame.ts` — 复用其 iframe + MessagePort 握手模式接入远程 overlay 宿主页（协议实现面：复用握手常量与 `watch`/`readFile` 部分，新增 overlay 协议方法或另立协议只复用握手模式，立项时定；`RUNTIME_HOST_PAGE` 是否参数化一并确定）。
- `apps/aiao-vscode/src/app/orbit-embedding.ts` — 嵌入握手处取得远程目标连接信息（与 [US-410](US-410-desktop-embedding.md) 同一接入点）。
