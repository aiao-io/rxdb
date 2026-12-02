---
id: ADESK-US-213
title: 远程编码客户端
status: In Progress
priority: High
epic: ADESK-EPIC-006
created: 2026-12-01
updated: 2026-12-02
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
- **聊天式界面**：助手文本按 token 流式显示；思考块与文本分开展示（折叠）；工具调用与结果成对可见（工具名、关键输入、结果摘要、进行中状态）；任务结束显示 token 用量与成功/失败原因。
- **权限确认**：远程 Claude 请求权限（执行命令、写文件等）时，界面弹出确认，用户可允许、拒绝、修改参数或记住规则；拒绝原因反馈给 Claude；确认超时的行为明确。交互式提问（AskUserQuestion 式选择题）以表单呈现。
- **网关强制边界**：网关在引擎询问之外有独立第二道闸——目录白名单与敏感路径黑名单（`.ssh`、`.aws`、凭据文件等）在网关侧直接拒绝，不依赖引擎的权限模式（`bypassPermissions` 会绕过引擎询问，不可作为远程暴露场景的防线）。
- **会话管理**：历史会话列表与内容回放；恢复（resume）继续既有会话；执行中可取消。
- **agent 网关**：驱动 Claude Code 的 Node 进程（Agent SDK 驱动 + WebSocket 通道 + 会话索引），随本故事交付为可部署产物；阶段 A 先在本机跑通端到端。
- **断线恢复**：连接中断后重连、状态追赶、消息不丢；不可恢复时状态明确。

### Out of Scope

- 终端（PTY）嵌入客户端；远程 Finder 与远程网络浏览场景（由 [ADESK-US-210](ADESK-US-210-remote-app-simulation-and-scheduling.md) 承接）。
- 多引擎（Codex 等）：事件模型按引擎无关的超集 schema 设计，候选阶段 C 再插第二个引擎。
- 账号与多用户隔离：阶段 A 为单用户本机使用；多用户与每用户凭据隔离另行立项。
- 文件回显联动（远程代码变更进入 Aiao Code，由 [ADESK-US-214](ADESK-US-214-working-tree-overlay-sync.md) 与 [US-413](../../../../apps/aiao-vscode/requirements/stories/US-413-remote-code-echo.md) 承接）；本故事不承诺把远程修改写入任何本地文件。
- 移动端专门设计；本地网络之外的公开监听与外部访问。

## 交付阶段

| 阶段 | 范围                                                     | 关闭判据                                      | 依赖                        |
| ---- | -------------------------------------------------------- | --------------------------------------------- | --------------------------- |
| A    | 本机 agent 网关 + 客户端端到端（聊天、状态、权限、会话） | AC#1～AC#10、AC#13、AC#14 本机档及 AC#15 通过 | ADESK-US-201、202、206      |
| B    | 远程目标接入：网关部署到远程目标、登记、连接与授权       | AC#11～AC#14 通过（AC#13、AC#14 验局域网档）  | 阶段 A；ADESK-US-210 阶段 A |
| C    | 候选阶段：多引擎适配（Codex app-server）                 | 另行评审                                      | 阶段 B；候选准入见下        |

阶段 C 是候选阶段，不参与当前关闭：准入条件是 Claude 路径验收完成、Codex app-server 协议（JSON-RPC，官方标注 experimental）稳定到可钉版本，且归一化事件模型经过一次真实实现检验。准入时重新评审范围与本故事状态；若届时具备独立用户价值、前置与关闭条件，另开编号。

## 验收标准

| #   | 前置条件                                            | 操作                                               | 预期结果                                                                                                                                                             | 状态 |
| --- | --------------------------------------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 客户端已在桌面打开                                  | 查看会话列表与连接状态                             | 显示已知会话与网关连接状态；无历史会话时显示空状态与新建任务入口                                                                                                     | ✅   |
| 2   | 网关未启动或不可达                                  | 打开客户端                                         | 显示连接失败原因与重试入口，不把远程会话显示为可用                                                                                                                   | ✅   |
| 3   | 已连接网关                                          | 提交一项任务                                       | 助手文本按 token 流式到达并按序显示                                                                                                                                  | ✅   |
| 4   | 任务执行中产生思考                                  | 查看会话                                           | 思考块可见且与正文分开（可折叠），状态与文本不混排                                                                                                                   | ✅   |
| 5   | 任务触发工具调用                                    | 查看会话                                           | 工具调用与结果成对可见，含工具名与结果摘要；执行中的工具显示进行中                                                                                                   | ✅   |
| 6   | 任务结束                                            | 查看会话                                           | 显示 token 用量与成功/失败原因，失败不伪报成功                                                                                                                       | ✅   |
| 7   | 任务请求权限（执行命令、写文件等）                  | 在确认界面选择允许、拒绝、修改参数或记住规则       | 允许后执行继续；拒绝后原因反馈给 Claude 并显示；修改的参数生效；超时行为明确                                                                                         | ✅   |
| 8   | 任务尝试读写网关允许范围之外（如敏感路径）          | 等待网关裁决                                       | 网关独立拒绝并显示原因，不把请求透传给引擎，也不依赖引擎权限模式                                                                                                     | ✅   |
| 9   | 任务执行中                                          | 取消任务                                           | 执行停止，状态可见，不残留「执行中」的会话                                                                                                                           | ✅   |
| 10  | 存在历史会话                                        | 浏览列表、回放内容、恢复继续                       | 历史会话可回放；恢复后按原会话继续，内容完整                                                                                                                         | ✅   |
| 11  | 已登记一个明确授权的远程目标，目标上部署了网关      | 选择目标并连接                                     | 客户端显示远程目标身份与连接状态；连接失败显示原因，不把远程会话伪装为可用                                                                                           | ⚠️   |
| 12  | 会话进行中连接中断、网关重启                        | 重连并继续                                         | 重连后状态追赶、消息不丢；不可恢复的会话有明确状态与处理入口                                                                                                         | ⚠️   |
| 13  | 会话进行中，任务持续产生流式事件（单条消息 ≤ 4KiB） | 观察界面更新延迟                                   | 从网关事件回调到界面渲染完成：本机 P95 ≤ 200ms、局域网 P95 ≤ 300ms（连续采样 30 条取 P95；起算点=网关收到 SDK 事件、终点=界面 DOM 更新完成；网络中断样本单列不计入） | ⚠️   |
| 14  | 任务请求权限                                        | 观察确认卡弹出延迟                                 | 从 `canUseTool` 触发到确认卡可见：本机 P95 ≤ 200ms、局域网 P95 ≤ 300ms（口径同 AC#13）                                                                               | ⚠️   |
| 15  | 本机网关已启动                                      | 未配对、使用过期凭据、撤销后重连或从未批准来源访问 | 均不能使用会话；合法来源只能用一次性配对码换取限时会话，撤销后所有通道停止接受操作                                                                                   | ✅   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

AC#1～3、#9 已通过阶段 A 本机验收：空列表和已有历史、连接被拒后的原因与重试、文本按序出现、取消后模型流停止且界面退出运行中。[正式构建浏览器断言](../../evidence/2026-12-02/coding-local-flows.txt)

AC#4 本机正式桌面可用键盘展开和收起模型公开提供的摘要，正文和工具状态独立展示。完成后从历史列表打开仍可折叠；回复中途重启网关也能回放已送达的摘要。[SDK、SQLite 和浏览器记录](../../evidence/2026-12-02/coding-thinking.txt)

AC#5、#7 已验证本机问答工具的进行中状态、输入、成功和拒绝摘要。等待 60 秒后，模型收到超时原因，桌面收回过期表单；文件和命令工具的验收见下文。[工具卡与超时记录](../../evidence/2026-12-02/coding-tool-outcomes.txt)

AC#6 已通过本机成功、模型拒绝后继续提交与取消的浏览器验收。[回合结果和用量](../../evidence/2026-12-02/coding-model-failure.txt)

AC#10 本机回放与续聊已验证。历史按回合显示工具结果、成功或失败状态、用量及失败原因。阶段 A 的 AC#1～#10、#13 和 #14 本机档、#15 已通过。[本机阶段 A 验收](../../evidence/2026-12-02/coding-stage-a.txt) · [延迟样本](../../evidence/2026-12-02/coding-stage-a-latency.json)。[跨连接回放](../../evidence/2026-12-02/coding-history.txt) · [本机续聊记录](../../evidence/2026-12-02/coding-resume.txt)。操作者启用历史留存后，网关被强制终止，重启后可重新配对并续聊已完成的会话；下一次模型请求含有先前的提示与回答。

网关支持在操作者指定的私有 IPv4 接口使用 TLS。回环测试验证了证书目标、来源、HTTPS 配对、WSS 授权与撤销。跨机验收仍待真实授权设备。[加密入口记录](../../evidence/2026-12-02/gateway-tls.txt)

AC#11 已验证登记目标在编码窗口显示机器名、系统和地址，并与配对连接关联。当前实测为回环目标。[登记到编码窗口的实测](../../evidence/2026-12-02/remote-target-session.txt)

AC#12 本机流式回复中途终止网关，新进程拒绝旧凭据。重新配对后，桌面回放含已送达的文字，能区分用户主动取消、模型拒绝和网关意外退出；撤销配对中止的回合也不会误报为用户取消。等待文件授权时进程被终止，重新配对后按调用 ID 显示中断工具卡，过期确认已失效。[文件权限中断回归](../../evidence/2026-12-02/coding-tool-replay.txt)。已登记的回环目标在回复中断后重新配对，客户端自动定位原会话并恢复部分文字和中断状态。跨机事件追赶仍待复验。[同一目标重连](../../evidence/2026-12-02/remote-target-catchup.txt)。[进程与桌面回归](../../evidence/2026-12-02/coding-gateway-restart.txt)

AC#13 本机档 30 个样本的 P95 为 1.30 ms。macOS Chromium 与同机 Linux 容器之间的 30 个样本，按 16 次校时计算的 P95 保守上界为 10 ms。真实双设备局域网档待测。[本机样本](../../evidence/2026-12-02/coding-text-latency.json) · [跨系统样本](../../evidence/2026-12-02/gateway-container-network.json)

AC#7、#8 本机文件请求支持修改名称和内容、填写拒绝原因、按连接和对话记住单个文件名。网关在授权及实际创建时核对参数，只能在私有工作目录新建文件。已验证敏感名、上级目录、符号链接、覆盖与重复授权的拒绝路径。命令工具运行 `node --check`，桌面修改目标文件后可确认执行，工具结果返回同一回合。三轮 SDK 请求验证了许可仅在当前连接和对话内按操作和文件名复用。[命令验收](../../evidence/2026-12-02/coding-script-permission.txt)。[文件裁决与正式桌面回归](../../evidence/2026-12-02/coding-file-permission.txt)

AC#14 本机 30 次文件权限请求从 `canUseTool` 到控件完整进入可视区域的 P95 为 25.91 ms。局域网档待测。[逐样本记录](../../evidence/2026-12-02/coding-permission-latency.json)

AC#15 本机 HTTP 和 WebSocket 均已验收。已配对长连接在租期结束时主动关闭，旧凭据重连被拒；撤销配对还会停止已发出的模型请求。[配对、到期与撤销实测](../../evidence/2026-12-02/coding-lease-expiry.txt)

验收证据：[正式桌面 Chromium 回归](../../evidence/2026-12-02/coding-browser-test.txt)从启动台打开单窗口，经回环 HTTP 配对与 WebSocket 驱动真实 SDK 子进程，验证错码重试、问答、最终用量、取消与撤销。模型端为本机夹具，不代表付费模型、远程部署或历史恢复通过。

[阶段 A 驱动记录](../../evidence/2026-12-02/claude-driver-test.txt)验证真实 SDK 子进程的文本增量、提问应答或拒绝、工具事件配对、用量、失败和取消；模型端为回环夹具，不是桌面端到端证据。[阶段 A 本机配对记录](../../evidence/2026-12-02/gateway-test.txt)只覆盖 HTTP 配对与会话探测，不证明浏览器或引擎已接通；阶段 B 的远程验收在真实远程目标上执行，不以本机模拟代替。

## 技术笔记

- 驱动层用 `@anthropic-ai/claude-agent-sdk`（TypeScript）进程内驱动，不用 pty：SDK 事件结构化（`stream_event` 的 `text_delta`/`thinking_delta`/`input_json_delta` 映射思考、文本与工具输入；`result` 携带 `usage`/`modelUsage`/失败原因；`canUseTool` 回调天然适配界面确认，可挂起等待用户裁决并回填 `updatedInput`/`updatedPermissions`；`resume`/`forkSession` 恢复会话，`interrupt()` 取消）。依据见可行性研究。
- 网关是远程目标上的 Node 进程：Agent SDK 驱动 Claude Code + WebSocket 通道 + 会话索引（扫描 Claude 的 JSONL 转录）；客户端只消费网关的归一化事件。事件模型按超集 schema 设计（`thinking`/`tool_use`/`tool_result`/`text`/`permission_request`/`status`/`complete` 等 kind），UI 不感知引擎细节。
- 权限确认在网关侧裁决：`canUseTool` 回调经 WebSocket 推给界面，用户回答后回填 Promise；评估顺序与超时语义对齐 SDK 行为，不可信用户禁用 `bypassPermissions`。
- 断线追赶：多客户端 writer 重连后重挂 + 会话状态核对（借鉴 cc-web 与 claude-web-ui 的 writer 重连与 `check-session-status` 设计；两者分别 MIT / AGPL，只借鉴设计不搬运代码）。
- 风险：SDK 与 Claude Code CLI 版本强耦合（以 `init.capabilities` 做 feature-detect、钉版本并设升级回归）；stream-json 私有字段不稳定；多用户隔离需每用户独立 `CLAUDE_CONFIG_DIR` 与进程隔离（阶段 B 之后另行立项）。
- 客户端与网关的凭证、会话转录不写入桌面本地库；会话元数据（列表、摘要）按 [ADESK-US-102](../desktop/ADESK-US-102-local-data-and-real-disk.md) 的本地存储规则保存。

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
