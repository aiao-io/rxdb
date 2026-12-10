---
id: ADESK-US-213
title: 远程编码客户端
status: In Progress
priority: High
epic: ADESK-EPIC-006
created: 2026-12-01
updated: 2026-12-09
tags: [application, remote, claude, coding, agent, gateway]
dependsOn: [ADESK-US-201, ADESK-US-202, ADESK-US-206]
capabilities: []
---

# 用户故事：远程编码客户端

## 作为/我想要/以便

**作为** 需要在另一台机器上跑 Claude Code 做编程的 Aiao Desktop 用户
**我想要** 在桌面的客户端应用里连接远程目标上的 agent 网关，用聊天式界面提交任务，实时看到思考、工具调用、token 用量与完成结果，在权限询问时亲自确认，并能取消、查看和恢复会话
**以便** 像在本地用 Claude Code 一样远程编程，同时对执行过程、权限和结果保持可见与掌控。

立项时桌面只有终端与本地开发工作台（[US-408](../../../../apps/aiao-vscode/requirements/stories/US-408-browser-terminal.md)、[ADESK-US-211](ADESK-US-211-git-terminal-workspace.md)），没有连接远程 Claude Code 的产品界面；[ADESK-US-210](ADESK-US-210-remote-app-simulation-and-scheduling.md) 已收窄为远程目标登记、能力声明与连接会话底座；Claude 客户端体验由本故事承接。可行性研究见 [远程编码客户端可行性研究](../../plans/remote-coding-client-feasibility.md)。

## 范围边界

### In Scope

- **客户端应用**：登记为桌面内置应用（builtin 组件，[D-30](../../decisions.md#d-30远程编码客户端的目标形态)），从 Dock 与启动台打开，单窗口；窗口行为遵守桌面窗口规则（最小化、关闭重开不丢状态）。
- **与现有软件的协同**：远程主机编程的控制面由桌面现有软件组合承载，不新建独立站点——本客户端承载 Claude 会话，[ADESK-US-215](ADESK-US-215-remote-terminal.md) 远程终端承载命令执行，Aiao Code 承载编辑与回显（[US-413](../../../../apps/aiao-vscode/requirements/stories/US-413-remote-code-echo.md)），GitHub 工作台承载版本同步（[ADESK-US-209](ADESK-US-209-github-opfs-workbench.md)、[ADESK-US-211](ADESK-US-211-git-terminal-workspace.md)）；各自独立窗口，共用同一远程目标登记。
- **会话列表与连接状态**：显示已知会话与当前连接的 agent 网关；网关不可连接时显示原因与重试入口，不把远程会话伪装为可用。
- **新会话与工作文件夹**：参考 Claude Desktop Code，把环境和文件夹选择放在输入区。只能选择网关已授权的目录；按已配对网关记住最近成功打开的文件夹，仍被授权才在重连后恢复。不新建仓库，不更改 Agent 的隔离和写入许可。
- **会话查找**：完成后自动刷新当前文件夹的历史。侧栏按当前文件夹展示；独立搜索面板显示最近记录与更新时间，支持 `⌘/Ctrl+K`、按标题搜索完整项目历史、打开后续聊。项目间的草稿和对话仍相互隔离。
- **聊天式界面**：助手文本按 token 流式显示 Markdown；标题、列表、表格和代码使用原生语义。顶层代码块在围栏闭合前就能展示，支持按语言高亮和独立复制，整段回答仍可复制 Markdown。思考摘要与正文分开，在「思考」视图默认折叠；工具调用与结果成对可见（工具名、关键输入、结果摘要、进行中状态）；任务结束显示 token 用量与成功/失败原因。
- **会话详情**：对照 Claude Desktop 的 Code 界面，右栏独立折叠 Environment 与 Context。区分项目路径、实际工作目录和回合的上下文估算；实时与历史保持正文、工具和公开思考摘要的顺序。
- **权限确认**：远程 Claude 请求权限（执行命令、写文件等）时，界面弹出确认，用户可允许、拒绝、修改参数或记住规则；拒绝原因反馈给 Claude；确认超时的行为明确。交互式提问（AskUserQuestion 式选择题）以表单呈现。
- **键盘、读屏与双语**：客户端界面（含权限确认与选择题表单）提供键盘等效操作与读屏可达，文案随 [ADESK-US-132](../desktop/ADESK-US-132-desktop-i18n.md) 与 D-29 中英双语。
- **网关强制边界**：网关在引擎询问之外有独立第二道闸——目录白名单与敏感路径黑名单（`.ssh`、`.aws`、凭据文件等）在网关侧直接拒绝，不依赖引擎的权限模式（`bypassPermissions` 会绕过引擎询问，不可作为远程暴露场景的防线）。
- **会话管理**：历史会话列表与内容回放；恢复（resume）继续既有会话；执行中可取消。
- **agent 网关**：驱动 Claude Code 的 Node 进程（Agent SDK 驱动 + WebSocket 通道 + 会话索引），随本故事交付为可部署产物；阶段 A 先在本机跑通端到端。
- **独立安装**：`aiao-desktop/apps/gateway` 提供 Node CLI 安装包，无交互终端也能运行。操作者用独立凭据登录回环管理页，查看状态、保存桌面来源与目录、签发和撤销配对码。配置在重启后加载，模型凭据由服务环境或本机私有文件提供。配置多项目根目录后，可以在 cladue 选择仓库，每个项目的工作树、会话历史和草稿独立。详见[验收清单](../../plans/gateway-cli-tasks.md)。
- **断线恢复**：连接中断后重连、状态追赶、消息不丢；不可恢复时状态明确。

### Out of Scope

- 终端（PTY）嵌入客户端；远程 Finder 与远程网络浏览场景（由 [ADESK-US-210](ADESK-US-210-remote-app-simulation-and-scheduling.md) 承接）。
- 多引擎（Codex 等）：事件模型按引擎无关的超集 schema 设计，候选阶段 C 再插第二个引擎。
- 账号与多用户隔离：阶段 A 为单用户本机使用；多用户与每用户凭据隔离另行立项。
- 文件回显联动（远程代码变更进入 Aiao Code，由 [ADESK-US-214](ADESK-US-214-working-tree-overlay-sync.md) 与 [US-413](../../../../apps/aiao-vscode/requirements/stories/US-413-remote-code-echo.md) 承接）；本故事不承诺把远程修改写入任何本地文件。
- 移动端专门设计；本地网络之外的公开监听与外部访问。

## 交付阶段

| 阶段 | 范围                                                     | 关闭判据                                    | 依赖                        | 状态 |
| ---- | -------------------------------------------------------- | ------------------------------------------- | --------------------------- | ---- |
| A    | 本机 agent 网关 + 客户端端到端（聊天、状态、权限、会话） | AC#1～AC#10、AC#13、AC#15、AC#17 通过       | ADESK-US-201、202、206      | ✅   |
| B    | 远程目标接入：网关部署到远程目标、登记、连接与授权       | AC#11、AC#12、AC#14、AC#16 通过（局域网档） | 阶段 A；ADESK-US-210 阶段 A | ⚠️   |
| C    | 候选阶段：多引擎适配（Codex app-server）                 | 另行评审                                    | 阶段 B；候选准入见下        | 候选 |

阶段 C 是候选阶段，不参与当前关闭：准入条件是 Claude 路径验收完成、Codex app-server 协议（JSON-RPC，官方标注 experimental）稳定到可钉版本，且归一化事件模型经过一次真实实现检验。准入时重新评审范围与本故事状态；若届时具备独立用户价值、前置与关闭条件，另开编号。

## 验收标准

| #   | 前置条件                                            | 操作                                               | 预期结果                                                                                                                                                                                                                                                                                                                                                | 状态 |
| --- | --------------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 客户端已在桌面打开                                  | 查看会话列表与连接状态                             | 显示已知会话与网关连接状态；无历史会话时显示空状态与新建任务入口                                                                                                                                                                                                                                                                                        | ✅   |
| 2   | 网关未启动或不可达                                  | 打开客户端                                         | 显示连接失败原因与重试入口，不把远程会话显示为可用                                                                                                                                                                                                                                                                                                      | ✅   |
| 3   | 已连接网关                                          | 提交一项任务                                       | 助手文本按 token 流式到达并按序显示                                                                                                                                                                                                                                                                                                                     | ✅   |
| 4   | 任务执行中产生思考                                  | 查看会话                                           | 思考块可见且与正文分开（可折叠），状态与文本不混排                                                                                                                                                                                                                                                                                                      | ✅   |
| 5   | 任务触发工具调用                                    | 查看会话                                           | 工具调用与结果成对可见，含工具名与结果摘要；执行中的工具显示进行中                                                                                                                                                                                                                                                                                      | ✅   |
| 6   | 任务结束                                            | 查看会话                                           | 显示 token 用量与成功/失败原因，失败不伪报成功                                                                                                                                                                                                                                                                                                          | ✅   |
| 7   | 任务请求权限（执行命令、写文件等）                  | 在确认界面选择允许、拒绝、修改参数或记住规则       | 允许后执行继续；拒绝后原因反馈给 Claude 并显示；修改的参数生效；超时行为明确；允许、拒绝、修改参数与记住规则均可纯键盘完成                                                                                                                                                                                                                              | ✅   |
| 8   | 任务尝试读写网关允许范围之外（如敏感路径）          | 等待网关裁决                                       | 网关独立拒绝并显示原因，不把请求透传给引擎，也不依赖引擎权限模式                                                                                                                                                                                                                                                                                        | ✅   |
| 9   | 任务执行中                                          | 取消任务                                           | 执行停止，状态可见，不残留「执行中」的会话                                                                                                                                                                                                                                                                                                              | ✅   |
| 10  | 存在历史会话                                        | 浏览列表、回放内容、恢复继续                       | 历史会话可回放；恢复后按原会话继续，内容完整                                                                                                                                                                                                                                                                                                            | ✅   |
| 11  | 已登记一个明确授权的远程目标，目标上部署了网关      | 选择目标并连接                                     | 客户端显示远程目标身份与连接状态；连接失败显示原因，不把远程会话伪装为可用                                                                                                                                                                                                                                                                              | ⚠️   |
| 12  | 会话进行中连接中断、网关重启                        | 重连并继续                                         | 重连后状态追赶、消息不丢；不可恢复的会话有明确状态与处理入口                                                                                                                                                                                                                                                                                            | ⚠️   |
| 13  | 会话进行中，任务持续产生流式事件（单条消息 ≤ 4KiB） | 观察界面更新延迟                                   | 从网关事件回调到界面渲染完成：P95 ≤ 200ms。口径：起算点=网关收到 SDK 事件（网关时间戳）、终点=界面 DOM 更新完成（浏览器 `performance.now`）；本机档两端同机，不涉时钟同步。采样：连续 30 条升序取第 95 百分位，离群值不剔除、网络中断样本单列不计入。阈值来源：预算（用户可感知上限），超过即失败。环境：桌面正式构建 Chromium 与网关同机（版本记证据） | ✅   |
| 14  | 同上（局域网档，阶段 B）                            | 观察界面更新延迟                                   | 从网关事件回调到界面渲染完成：P95 ≤ 300ms。口径：起算点=网关收到 SDK 事件（B 机网关时间戳）、终点=界面 DOM 更新完成（A 机浏览器），跨机用 LAN 套件的时钟偏移校准折算（往返偏移估计，偏移上界记证据）。采样、阈值来源、超过即失败同 AC#13。环境：A/B 两机同局域网（机型与版本记证据）                                                                    | ⚠️   |
| 15  | 任务请求权限                                        | 观察确认卡弹出延迟                                 | 从 `canUseTool` 触发到确认卡可见：P95 ≤ 200ms（本机档，口径同 AC#13）                                                                                                                                                                                                                                                                                   | ✅   |
| 16  | 同上（局域网档，阶段 B）                            | 观察确认卡弹出延迟                                 | 从 `canUseTool` 触发到确认卡可见：P95 ≤ 300ms（局域网档，口径同 AC#14）                                                                                                                                                                                                                                                                                 | ⚠️   |
| 17  | 本机网关已启动                                      | 未配对、使用过期凭据、撤销后重连或从未批准来源访问 | 均不能使用会话。合法来源用操作者配置的固定码换取独立的限时会话。操作员撤销后，所有通道停止接受操作，直至显式重新启用配对。                                                                                                                                                                                                                              | ✅   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

运行 `pnpm nx run aiao-desktop:gateway-test` 和 `pnpm nx run aiao-desktop:gateway-browser-test`，复验会话、流式输出、工具授权、取消和本机恢复。局域网的延迟、工具确认和断线追赶按真实授权目标验收。 [验收记录与原始结果](../../plans/ADESK-US-213-evidence.md)。

同一仓库的 [Claude Desktop Code / DeepSeek 真机对照](../../plans/ADESK-US-213-evidence.md#claude-desktop-code-交互对照) 验证 Environment、Context、选择题与回放；自动回归另用本机替身复验事件顺序。

远程编码内容区在浅色模式下使用不透明的纯白背景，由桌面冒烟验证。[language.lazyHelpAndCoding](../../../apps/e2e/src/groups/language.mjs)

## 技术笔记

- 驱动层用 `@anthropic-ai/claude-agent-sdk`（TypeScript）进程内驱动，不用 pty：SDK 事件结构化（`stream_event` 的 `text_delta`/`thinking_delta`/`input_json_delta` 映射思考、文本与工具输入；`result` 携带 `usage`/`modelUsage`/失败原因；`canUseTool` 回调天然适配界面确认，可挂起等待用户裁决并回填 `updatedInput`/`updatedPermissions`；`resume`/`forkSession` 恢复会话，`interrupt()` 取消）。依据见可行性研究。
- 网关是远程目标上的 Node 进程：Agent SDK 驱动 Claude Code + WebSocket 通道 + 会话索引（扫描 Claude 的 JSONL 转录）；客户端只消费网关的归一化事件。事件模型按超集 schema 设计（`thinking`/`tool_use`/`tool_result`/`text`/`permission_request`/`status`/`complete` 等 kind），UI 不感知引擎细节。
- 权限确认在网关侧裁决：`canUseTool` 回调经 WebSocket 推给界面，用户回答后回填 Promise；评估顺序与超时语义对齐 SDK 行为，不可信用户禁用 `bypassPermissions`。
- 断线追赶：多客户端 writer 重连后重挂 + 会话状态核对（借鉴 cc-web 与 claude-web-ui 的 writer 重连与 `check-session-status` 设计；两者分别 MIT / AGPL，只借鉴设计不搬运代码）。
- 风险：SDK 与 Claude Code CLI 版本强耦合（以 `init.capabilities` 做 feature-detect、钉版本并设升级回归）；stream-json 私有字段不稳定；多用户隔离需每用户独立 `CLAUDE_CONFIG_DIR` 与进程隔离（阶段 B 之后另行立项）。
- 网关默认把本应用的原生 JSONL 转录存入服务账户的 Claude Code 会话目录 `~/.claude/projects/`，按桌面来源和项目隔离，只读取自身转录；网关继续使用独立的配置目录和凭据。显式选择历史目录或临时模式时不使用默认目录。
- 本机 Claude Code 桌面端的同一条助手回复可对应多条 JSONL 记录：同 `message.id` 下常见独立的 `thinking`、`text`、`tool_use` 内容块。历史回放在分页前合并相邻同 ID 的助手记录，保留内容块的原顺序；用户消息和工具回执仍是合并边界。对照只记录结构，不复制本机真实会话正文到仓库。
- 模型凭据、限时会话凭据和会话转录不写入桌面本地库。本机回环目标配对码的记忆与清除见 [ADESK-US-218](ADESK-US-218-cladue-remember-pairing.md)。会话元数据（列表、摘要）按 [ADESK-US-102](../desktop/ADESK-US-102-local-data-and-real-disk.md) 的本地存储规则保存。

## 实现文件

- `aiao-desktop/gateway/loopback.mjs`：本机配对与会话探测。
- `aiao-desktop/gateway/text-turn.mjs`、`question-permission.mjs`：纯文本与可选提问的单轮 Claude 驱动，通过 `chat-socket.mjs` 与 `turn-channel.mjs` 接入桌面窗口；不开放文件读写或 shell。

- `aiao-desktop/apps/web/src/app/apps/coding/`：按需加载的内置窗口与本页会话视图。

## References

- [ADESK-EPIC-006 远程应用仿真与调度](../../epics/ADESK-EPIC-006.md)
- [ADESK-US-210 远程目标登记、能力声明与连接会话](ADESK-US-210-remote-app-simulation-and-scheduling.md)
- [远程编码客户端可行性研究](../../plans/remote-coding-client-feasibility.md)
- [ADESK-US-211 终端、GitHub Desktop 与 Aiao Code 共用仓库](ADESK-US-211-git-terminal-workspace.md)
- [Aiao Code 工作台（apps/aiao-vscode）](../../../../apps/aiao-vscode/README.md)
