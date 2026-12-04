# 远程编码客户端可行性研究

> 历史研究稿，下述备选不作为实现依据。2026-12-01 Q1～Q4 已确认：US-213 阶段 A 优先；US-210 只管目标登记与连接；US-214 用网关快照与版本增量，本地 RxDB 存储，v1 不回写。以 [D-30](../decisions.md#d-30远程编码客户端的目标形态) 为准。本文原先提出的代收 OAuth 凭证方案不采用。

2026-12-01。本文回答「能不能做、用什么做法、主要风险」；对应的产品承诺见 [ADESK-US-213 远程编码客户端](../stories/application/ADESK-US-213-remote-coding-client.md)、[ADESK-US-214 工作区未提交变更的 RxDB 同步与提交清理](../stories/application/ADESK-US-214-working-tree-overlay-sync.md)、[ADESK-US-215 远程终端](../stories/application/ADESK-US-215-remote-terminal.md) 与 Aiao Code 侧的 [US-413 远程代码变更回显](../../../apps/aiao-vscode/requirements/stories/US-413-remote-code-echo.md)。

结论的复验方式：两个参考仓库的浅克隆在 `/tmp/ref-cc-web` 与 `/tmp/ref-claude-web-ui`（2026-12-01 克隆），SDK 与 Codex 结论来自官方文档（URL 见各节）；本仓库相关代码的断言以符号名与文件路径锚定。

## 结论摘要

- **可行，路线明确。** 驱动层用 `@anthropic-ai/claude-agent-sdk` 进程内驱动（结构化事件、`canUseTool` 权限回调、会话恢复与中断），不做 PTY 解析；远程执行靠自研 agent 网关（部署在远程目标上的 Node 进程）承载 SDK 与 WebSocket 通道。
- **两个参考仓库都不可直接复用**：cc-web 是 MIT，可以借鉴设计；claude-web-ui 是 AGPL-3.0，只能参考不能搬代码。两者都**不做**编辑器回显；cc-web 有 rsync 式的未提交文件同步（文件级镜像、自注不安全、无冲突裁决），claude-web-ui 没有。结构化 overlay（可查询、可裁决、提交后显式清理）仍是我们的差异化。
- **回显通道已有现成侵入点**：Aiao Code 的 `WorkbenchSession.applyExternalFiles()` 已承接桌面文件导入、终端回写、Markdown 写回三路外部变更；缺的是推送通道——首选复用工作台既有的远程宿主页模式（`runtime-host-frame.ts` 的 iframe + MessagePort 握手），连接建立先按「仓库 + 路径 + 版本」拉全量再注册 watch；Orbit 现有 `workspace` 通道无 overlay 操作与宿主推送，协议扩展待立项。
- **overlay 同步用自家 RxDB**：未提交变更以「仓库 + 路径」为粒度做双向复制，提交后软删 + 清扫；冲突语义对齐本仓库已接受的「同步冲突与 git 一致」决策。
- **远程控制面落在桌面现有软件内**：远程编码客户端（Claude 会话）+ 远程终端 + Aiao Code 回显 + GitHub 工作台，各自独立窗口、共用远程目标登记，不新建独立站点；低延迟按各故事 AC 的口径验收（客户端流式 P95 ≤ 200ms 本机 / 300ms 局域网，overlay 可见 P95 ≤ 500ms 本机 / 1s 局域网，终端回显 P95 ≤ 200ms 本机 / 300ms 局域网）。
- **多引擎放第二阶段**：Codex 的 app-server（JSON-RPC）是官方推荐的程序化接口，但权限模型与文本粒度与 Claude 差异大；事件模型按超集 schema 设计，UI 只消费归一化事件。

## 参考仓库对比

| 维度           | cc-web（zbc0315/cc-web）                                                                                                                        | claude-web-ui（HeliosAiden/claude-web-ui）                                                                                                                       |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 许可证         | MIT，商用友好                                                                                                                                   | AGPL-3.0-or-later，网络服务 copyleft，只可参考设计                                                                                                               |
| 驱动方式       | PTY 为主（node-pty 每项目一个终端），结构化消息**另路** tail CLI 原生 JSONL（`backend/src/session-manager.ts`），50ms 去抖增量读、稳定 block id | 进程内 `@anthropic-ai/claude-agent-sdk` 的 `query()`（`server/claude-sdk.js`），`for await` 流式收事件；PTY 会话切「follower 模式」轮询 JSONL                    |
| 状态显示       | PreToolUse 钩子即时置 phase + JSONL tail 更新 + PTY 活动打点；token 经 statusLine 钩子上报                                                      | SDK 事件归一化为 `NormalizedMessage`（`stream_delta`/`thinking`/`tool_use`/`permission_request`/`status`/`complete` 等 kind），token 从 `result.modelUsage` 合成 |
| 权限确认       | PermissionRequest 钩子脚本长挂 HTTP + HMAC 回环 + fail-closed（`backend/src/approval-manager.ts`）                                              | `canUseTool` 回调 → WebSocket `permission_request` → 前端确认回填 Promise，支持改参数、记住规则、超时                                                            |
| 会话管理       | CLI JSONL 是唯一真相源，`--continue` 恢复，守护进程重启 `resumeAll()`                                                                           | 扫描 + chokidar 监听 `~/.claude/projects/*.jsonl` 索引进 SQLite，JSONL 分页回放，SDK `resume` 恢复                                                               |
| 界面形态       | 终端为主 + 悬浮聊天层（xterm.js）                                                                                                               | VS Code 式 IDE 布局（聊天 + 文件树 + 终端 + Git 面板）                                                                                                           |
| 编辑器回显     | 无（文件浏览器只 read/write）                                                                                                                   | 无（文件树只展示本机文件）                                                                                                                                       |
| 未提交文件同步 | 有：rsync 双向（`backend/src/sync-service.ts` 等，SSH + cron 调度、排除 `.git/` 与 `node_modules/`，自注双向不安全、删除需手工）                | 无                                                                                                                                                               |
| 多用户隔离     | 工作区目录约定，共享 OS 账户                                                                                                                    | sessions/projects 全局表，无行级归属（平台模式靠反向代理兜底）                                                                                                   |

对我们最有价值的借鉴（均为设计，不搬代码）：JSONL 增量 tail 与稳定 block id（cc-web）；`normalizeMessage` 事件归一化对照表、writer 多客户端重连与状态追赶、provider registry 分层（claude-web-ui）。

## 驱动层选型（Claude Code）

| 方案                                                                          | 结论                                                                                                                                                                                                                                                                                                                                                                                       |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Agent SDK（进程内 `query()`）                                                 | **推荐**。事件结构化（`stream_event` 的 `text_delta`/`thinking_delta`/`input_json_delta`；`result` 带 `usage`/`modelUsage`/`total_cost_usd`/失败原因）；`canUseTool` 天然适配界面确认；`resume`/`forkSession` 恢复；`interrupt()` 取消；`spawnClaudeCodeProcess` 与 `sessionStore` 覆盖远程 spawn 与跨机恢复。来源：[Agent SDK 文档](https://code.claude.com/docs/en/agent-sdk/typescript) |
| 直接 spawn `claude -p --input-format stream-json --output-format stream-json` | 零依赖备选。NDJSON 事件与 SDK 同源，但无 `canUseTool`（只能 `--allowedTools` 静态白名单）、控制面（打断/切模型）要自实现、类型自维护。来源：[headless 文档](https://code.claude.com/docs/en/headless)                                                                                                                                                                                      |
| PTY 包装                                                                      | 不选。输出是 ANSI 序列，无结构化事件；官方明确程序化用途走 `-p`/SDK。                                                                                                                                                                                                                                                                                                                      |

本机实测（2026-12-01，本工作树）：当前 PATH 无 `claude` 命令（未进一步核实机器其他位置的 CLI，该环境结论不推广）；SDK 未安装。落地时 SDK 经平台 optionalDependencies 自带 CLI 二进制，`pathToClaudeCodeExecutable` 可覆盖。

主要风险：SDK 与 CLI 版本强耦合（大量字段标注「Requires Claude Code v2.1.x+」），以 `init.capabilities` 做 feature-detect、钉版本并设升级回归；stream-json 私有字段不稳定；`streaming input + canUseTool + 后台 subagent` 组合有已知缺陷（[claude-agent-sdk-typescript#376](https://github.com/anthropics/claude-agent-sdk-typescript/issues/376)）；多用户隔离需每用户独立 `CLAUDE_CONFIG_DIR` + 进程/容器隔离；`bypassPermissions` 会绕过 `canUseTool`，对不可信用户禁用。

远程形态：官方无第三方 `--connect` 公开接口；远程执行 = 网关进程在远程目标上跑 SDK（stdio 控制协议经 SSH/容器通道自管），配 `sessionStore` 实现跨机 resume。

## 引擎扩展（Codex）

- 官方程序化接口是 `codex app-server`（双向 JSON-RPC，stdio/ws/unix socket）：有 `item/agentMessage/delta` 流式增量、审批请求（`item/commandExecution/requestApproval` → accept/decline/cancel）、thread 全生命周期；官方 VS Code/Web/macOS 客户端同一接口。`codex exec --json` 是单向 JSONL，无增量文本、无审批通道，只作备选。来源：[app-server 文档](https://developers.openai.com/codex/app-server/)
- 仓库与 npm 包 Apache-2.0 可再分发，但 OpenAI/Codex 商标不能用于产品名；凭据是 ChatGPT OAuth 或 `CODEX_API_KEY`。
- **第一阶段不做双引擎**：真实成本在权限模型（Claude 是回调、Codex 是 JSON-RPC 审批请求）与文本粒度（增量 vs 整段）的适配，驱动层约 1.5～2 倍工作量。事件总线按「超集 schema + 引擎适配层」设计，UI 只消费归一化事件。

## Aiao Code 回显通道

- 现成侵入点：`apps/aiao-vscode/src/workbench/session.ts` 的 `WorkbenchSession.applyExternalFiles(files, removedPaths)` —— 与在途保存串行化 → CAS 保存 → 合并快照（保留未保存缓冲与标签），状态变化自动刷新文件树与已打开编辑器。现调用方三处：桌面文件导入（`mount.ts`）、终端回写（`workbench-terminal.ts`）、Markdown 扩展二进制写回（`mount.ts`）。远程回显通道新增 `adjudicate` 冲突模式，既有三路保持 `merge` 语义不动。
- 通道（已核实）：Orbit 的 `workspace` 通道是纯请求/响应（60s 时限、全文件 base64），没有宿主 → 应用的推送事件，不适合实时回显；首选复用工作台既有的远程宿主页模式（`runtime-host-frame.ts` 的 iframe + MessagePort 握手，Vivari/Nodepod 同款），独立部署同样成立。第一期冻结协议形态「仓库 + 路径 + 版本 + 全内容」。
- 边界：外部变更与本地未保存草稿同路径时走明确裁决，不静默覆盖；正被编辑文件的外部变更只落已保存快照、缓冲保留；Monaco 编辑器全量刷新会丢光标与撤销历史（默认 CodeMirror 已做最小差量更新、外部变更不进撤销历史，不在 v1 承诺）。

## 工作区 overlay 同步（RxDB）

- 实体：`WorkingTreeOverlay`（文档粒度「仓库 + 路径」，同路径收敛到最新状态）：`id`=repoId+path、内容哈希（sha256，两端统一）、`baseCommit`（捕获时 HEAD）与 `baselineSha`、变更类型、`origin`、`deviceId`、`staged`、`updatedAt`+`seq`、软删 `deleted`/`gcAt`。远端捕获以 git 为真相源：`git status --porcelain=v2`（重命名占两行直接成对）+ `git hash-object` + `git rev-parse HEAD:<path>`，不依赖文件系统事件；浏览器端 wasm-git 的等价能力（`status --short`、index/HEAD 两侧 blob 比对）已核实存在。
- 复制栈盘点（已实测，本 fork `@aiao/rxdb` 0.0.28）：没有上游 RxDB 的 `ReplicationOptions`，等价面是 `rxdb-plugin-sync` 的 `PullOptions`/`PushOptions`（手动调用，无 live 循环与内建 retry），水位线在系统表 `RxDBSync`（`lastPullRemoteChangeId`/`lastPushedChangeId`），远端身份不匹配抛 `RemoteBackendMismatchError`。**变更日志 append-only、仓库无 purge/compaction API**——因此文件内容字节**不进文档与变更日志**：元数据走同步，内容经外置载荷通道按需传输（p2p files 式 manifest + 字节区间拉取，本仓 `rxdb-plugin-p2p` 已产品化该形态）。这样「提交上 git 后清理 overlay 数据」在物理上成立：清理的是 overlay 行（软删墓碑 + GC 物理删），日志只含元数据。
- 传输通道两候选（立项时二选一）：a) WebSocket 直连 agent 网关——需要新 WS 信封包 + 远端 sync 适配器（仿 `rxdb-adapter-supabase` 形态）；b) HTTP pull/push + SSE 变更通知（复用 `rxdb-adapter-http` transport）——该适配器当前只支持 QueryCache 只读缓存，`pullChanges`/`mergeChanges` 直接抛错，远端幂等/回执语义要自建。两者都要自证幂等与回执。
- 冲突：引擎没有逐实体的挂起冲突存储（`MERGE`/`DEFER` 会使整轮拉取 fail-closed 回滚、游标不推进）——v1 冲突不依赖引擎 conflictResolver：overlay 行应用层冲突标志 + 裁决流，「一个文件冲突不阻塞其余同步」。同文件两端各改 → 冲突态保留双方内容，用户裁决；对齐「同步冲突与 git 一致」（依托分支与工作树，不做 CRDT、不改进 LWW）。
- 提交检测与清理：每轮心跳 `rev-parse HEAD` + porcelain；对每行 overlay，若新 HEAD 树中该路径 blob oid == overlay 内容 oid → 判已提交，软删 + GC。blob-oid 相等判定对 rebase/amend/force-push 稳健；已提交路径绝不把 overlay 内容回写工作树；删除同步先推后删，避免 LWW 下先删后推的复活时序。
- 大文件：v1 整文件内容经载荷通道同步，上限行为明确（分块或拒收并提示），不承诺 patch 级增量。

## 风险清单

1. SDK/CLI 版本配对与协议漂移（缓解：feature-detect、钉版本、升级回归）。
2. 多用户隔离与凭据（v1 单用户，多用户另行立项；每用户独立配置目录 + 进程隔离）。
3. 许可证：claude-web-ui 为 AGPL，只参考设计；cc-web 为 MIT，可借鉴（仍以自研为主，避免照搬其「PTY 为中心」的消息契约）。「借设计不抄代码」的合规红线在开发前定案。
4. 变更日志 append-only、仓库无 purge/compaction：内容字节一旦进日志就无法物理清理，直接违背「上 git 后清理」的承诺——内容必须外置载荷，这是立项前的硬约束。
5. 引擎无逐实体冲突挂起存储（`MERGE`/`DEFER` 整轮 fail-closed）：v1 冲突走应用层裁决，不依赖引擎 conflictResolver；默认 LWW 按 `createdAt` 决胜，overlay 行须避开该路径。
6. 可达范围与证书：纯前端浏览器页不接受自签 wss（无钉扎例外入口）；v1 限定本机/局域网或用户自有域隧道，公网直连需域名证书与 Origin 白名单。回显宿主页另有嵌入前提：宿主页需受信 HTTPS + COEP/CORP 才能被线上工作台 iframe 并激活 `crossOriginIsolated`（`runtime-host-frame.ts` 的要求），局域网明文 http 网关页不可直嵌——「宿主页可嵌入」是阶段 B 回显的准入条件。
7. 大文件与高变更频率的复制性能（上限 + 收敛 + 批处理）。
8. overlay 与 git 的边界：重命名、CRLF、`.gitignore` 外文件、提交清理的幂等性（blob-oid 相等判定对 rebase/amend 稳健，立项时以用例实证）。
9. 回显保真度：Monaco 全量刷新丢光标与撤销栈（默认 CodeMirror 已做最小差量更新；协议冻结「全内容」，增量 diff 二期）。
10. 安全边界：远程暴露放大攻击面，「允许」按钮即 RCE 授权；网关第二道闸（目录/敏感路径黑名单）为必选而非可选项。
11. 变更捕获来源：以 git 工作树字节为真相源，避免转录截断导致内容损坏（cc-web 的 session-manager 有 4KB 截断，不可照搬）。

## 开放决策点

以下决策影响故事范围与实现形态。已拍板项标注决策出处（见 [decisions.md](../decisions.md)），未拍板项保留备选供后续评审：

1. 驱动方式：Agent SDK 进程内（已拍板，ADESK-US-213 已交付；备选 PTY + JSONL tail / 裸 spawn stream-json）。
2. 远程连接形态：先本机/局域网端到端（阶段 A），SSH 到自有主机为第一个远程形态；自建远程进程托管（`spawnClaudeCodeProcess` + `sessionStore`）是 ADESK-US-210 断线恢复 AC 的真正工程载体，不进本期。
3. 引擎范围：一期只 Claude（已拍板，D-30）；事件信封按超集设计（预留 delta/approval 字段），Codex 二期经 app-server 接入（ADESK-US-213 候选阶段 C）。
4. 内容载荷与清理语义：元数据同步 + 字节外置载荷（已拍板，D-30，保证「提交后清理」物理成立）；备选内容进日志（接受不可清理）或给引擎加 purge/compaction（core 新能力）。
5. 同步方向：v1 只做远程 → 本地回显（已拍板，D-30）；本地变更回写远程工作树列为候选阶段，另行评审后才可实施。
6. 传输通道：WS 直连网关（已拍板，D-30 Q9 同日定案：宿主页 + 一次性票据）；HTTP pull/push + SSE 通知（复用 transport、自建远端幂等/回执）为备选。
7. 回显通道：远程宿主页（iframe + MessagePort）为首选；协议第一期冻结「仓库 + 路径 + 版本 + 全内容」。
8. 产品形态与治理归属：桌面内置应用起步（已拍板，D-30；ADESK-US-213 入 EPIC-006），客户端本体架构不写死桌面耦合，按独立产品演进。
9. 凭证与认证：v1 单用户本机；凭据只走用户在本机未修改的 Claude Code 里自行登录或自带 API key，桌面与网关不读不存不中转 Claude.ai 登录凭据（已拍板，D-31）。
10. 终端视图：v1 纯结构化聊天（PTY + follower 二期再议）。
11. 权限边界：引擎询问透传 + 网关第二道闸（已写入 ADESK-US-213 AC#8）；「记住规则」已随 ADESK-US-213 AC#7 交付并可用，不再后补。
