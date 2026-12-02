---
id: ADESK-US-214
title: 工作区未提交变更回显与提交清理
status: In Progress
priority: High
epic: ADESK-EPIC-006
created: 2026-12-01
updated: 2026-12-02
tags: [application, remote, sync, rxdb, git, overlay, working-tree]
dependsOn: [ADESK-US-213]
capabilities: []
---

# 用户故事：工作区未提交变更回显与提交清理

## 作为/我想要/以便

**作为** 在远程机器上改代码、在本地继续工作的 Aiao Desktop 用户
**我想要** 远程工作区里尚未 git 提交的代码通过网关协议回显到本地并持久化在本地 RxDB，git 提交后这些回显数据自动清理
**以便** 我能在本地查看和继续处理远程未提交的工作，同时让 git 保持提交后唯一真相；本地改动回写远程不属于 v1。

具体症状：当前只有 git 同步（[ADESK-US-209](ADESK-US-209-github-opfs-workbench.md)），远程机器上未提交的改动在本地看不到、也不能继续编辑；[ADESK-US-210](ADESK-US-210-remote-app-simulation-and-scheduling.md) 的远程 Finder 只承诺「读取选定的文件内容」，不是工作区同步。本故事与 [US-413](../../../../apps/aiao-vscode/requirements/stories/US-413-remote-code-echo.md)（Aiao Code 一侧的变更注入）配套交付，可行性研究见 [远程编码客户端可行性研究](../../plans/remote-coding-client-feasibility.md)。

## 范围边界

### In Scope

- **overlay 实体**：以仓库为单位记录未提交变更——路径、内容哈希、基线提交、变更类型（新增/修改/删除）、设备、时间戳；同一路径收敛到最新状态。
- **远程端捕获**：agent 网关观察远程 git 工作树（未提交变更经 git 状态与内容哈希得出），通过应用层协议发送快照、带版本号的增量与回执。
- **本地存储与同步**：桌面以本地 RxDB 实体持久化 overlay（沿用 [ADESK-US-102](../desktop/ADESK-US-102-local-data-and-real-disk.md) 的本地 SQLite 存储）；v1 仅远程到本地，断线后按版本增量补齐。该协议不依赖网关 RxDB 或 RxDB replication backend；RxDB 网关同步能力另随平台 US-712 阶段 B 评审。
- **本地注入与仓库配对**：按规范化 origin URL + 分支把远程工作树绑定到本地仓库（GitHub 工作台条目或 Aiao Code 项目）；同步到本地的 overlay 状态经桌面传递远程目标连接信息，由 Aiao Code 按 [US-413](../../../../apps/aiao-vscode/requirements/stories/US-413-remote-code-echo.md) 的通道拉取注入（注入落点与本地 git 提交路径的边界以 US-413 的落点 AC 为准）。v1 只回显远程变更；本地编辑写回远程工作树列为候选阶段。没有 GitHub 远端时是否接收只读回显，待 Q9 拍板。
- **提交检测与清理**：任一端 git 提交（HEAD/索引变化）后，对应路径的 overlay 行被清理（软删 + 清扫）；跨端交接以 git 为准——提交只推进本端 HEAD，另一端经 git pull/push 拿到后再完成清理与注入移除；本地端清理心跳由桌面运行、远程端由网关运行；清理幂等，重启与重复清扫无副作用、不复活。
- **冲突**：同一文件两端各改（同基线不同内容）时进入冲突态，保留双方内容，由用户裁决，裁决界面在 Aiao Code 编辑器内（与注入边界裁决复用同一交互）；裁决规则对齐本仓库已接受的「同步冲突与 git 一致」决策。

### Out of Scope

- CRDT 自动合并与「改进 LWW」：本仓库已决策不做，冲突一律停在裁决态。
- `.git` 目录、已提交历史、分支与标签的同步：这些走 git 同步，不经 overlay。
- 全量文件备份与恢复（[ADESK-US-111](../desktop/ADESK-US-111-backup-and-storage-health.md) 的职责）；把远程文件自动写入本地虚拟磁盘 Finder。
- 二进制大文件的增量同步与差异压缩：v1 按整文件内容同步，超限行为见 AC，不承诺 patch 级增量。
- 子模块、符号链接与 `.gitignore` 外文件的同步语义（技术笔记记录风险，另行验收）。

## 交付阶段

| 阶段 | 范围                                      | 关闭判据                              | 依赖                                |
| ---- | ----------------------------------------- | ------------------------------------- | ----------------------------------- |
| A    | 网关快照/增量协议、本地 overlay、仓库配对 | AC#1～AC#3、AC#15 通过                | ADESK-US-213 阶段 A                 |
| B    | 远程到本地增量、断线补齐与冲突提示/裁决   | AC#4～AC#6、AC#11、AC#14 通过         | 阶段 A；ADESK-US-210 阶段 A         |
| C    | 提交检测与清理、幂等清扫、Aiao Code 注入  | AC#7～AC#10、AC#12、AC#13、AC#16 通过 | 阶段 B；US-413；ADESK-US-213 阶段 B |

## 验收标准

| #   | 前置条件                                                | 操作                                | 预期结果                                                                                                                                                                                | 状态 |
| --- | ------------------------------------------------------- | ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 已连接网关，远程工作树产生未提交变更（新增/修改/删除）  | 查看本地 overlay 集合               | 每个变更路径出现对应行：路径、内容哈希、变更类型、基线提交与时间                                                                                                                        | ✅   |
| 2   | 远程变更已入 overlay                                    | 经载荷通道读取该路径内容            | 内容字节与远程工作树一致                                                                                                                                                                | ✅   |
| 3   | 同一路径连续多次变更                                    | 等待同步收敛                        | overlay 按路径收敛到最新状态，不重复堆积历史行                                                                                                                                          | ✅   |
| 4   | 复制通道中断后恢复                                      | 重连并等待增量补齐                  | 中断期间的变更补齐，不重放旧状态                                                                                                                                                        | ✅   |
| 5   | 本地编辑了 overlay 中的文件                             | 检查 v1 同步方向                    | 本地编辑不会写回远程工作树；该能力属于候选阶段                                                                                                                                          | ✅   |
| 6   | 同一文件两端各改（同基线不同内容）                      | 在 Aiao Code 编辑器内查看并裁决冲突 | 双方内容都保留在冲突态，裁决只改变本地注入结果，不静默覆盖任何一端                                                                                                                      | ⚠️   |
| 7   | 任一端 git 提交了某路径的变更                           | 等待清理                            | 对应 overlay 行被清理，该路径此后以 git 同步为准；已提交内容不被 overlay 旧状态覆盖                                                                                                     | ✅   |
| 8   | 清理后重启网关与桌面                                    | 重复清扫并重开                      | 已清理的行不复活；重复清扫无副作用                                                                                                                                                      | ✅   |
| 9   | 桌面里打开 Aiao Code 窗口                               | 查看远程变更                        | 远程未提交变更出现在 Aiao Code 的文件树与编辑器里（注入语义以 [US-413](../../../../apps/aiao-vscode/requirements/stories/US-413-remote-code-echo.md) 的 AC 为准）                       | ⚠️   |
| 10  | 单个文件内容超过传输上限                                | 触发同步                            | 行为明确：分块同步或拒收并提示原因，不静默截断                                                                                                                                          | ⚠️   |
| 11  | 远程工作树产生变更，捕获心跳 ≤ 250ms（单文件 ≤ 512KiB） | 观察本地 overlay 可见延迟           | 从远程端捕获该变更到本地 RxDB 行可见：本机 P95 ≤ 500ms、局域网 P95 ≤ 1s（连续采样 30 次取 P95；起算点=远程端捕获（心跳轮询或事件触发）、终点=本地 RxDB 行可见；网络中断样本单列不计入） | ⚠️   |
| 12  | 本地端 git 提交某路径并推送，远程尚未 pull              | 等待远程端心跳与清理                | 已清理路径保持清理态（抑制规则：记录已清理路径+内容 oid，远程 HEAD 未前进且工作树字节未变时不重新捕获）；远程 pull 后不产生新行                                                         | ✅   |
| 13  | 非提交端本地 HEAD 尚未包含该提交                        | 等待清理与注入移除                  | 清理与注入移除只在本地 HEAD 已包含对应 blob（git 同步到位）后执行；长期不 fetch 时有明确提示，不静默移除用户正在看的内容                                                                | ⚠️   |
| 14  | 捕获到的文件版本已被远程新版本取代                      | 客户端按旧版本读取内容              | 不以新内容冒充旧版本；刷新元数据后只注入与版本、内容哈希一致的字节                                                                                                                      | ✅   |
| 15  | 远程仓库有 GitHub 远端，本地存在同一仓库                | 完成配对                            | 按规范化 origin URL + 分支绑定远程工作树与本地仓库；远程提交后本地 GitHub 工作台不自动更新，由用户手动 pull（同步到位后清理按 AC#13 完成）                                              | ✅   |
| 16  | 远程 Claude 会话克隆了新仓库（含未推送提交）            | 在本地查看                          | 远程新仓库在本地出现登记条目与打开入口；baseCommit 与 GitHub 远端头不一致时的注入与清理语义明确                                                                                         | ⚠️   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

AC#1～#3、#14 已通过正式桌面和真实 Git 工作树验证。远端提交后重开仍可读取上次保存的元数据，等本地分支就绪后再清理。[捕获、载荷与备份实测](../../evidence/2026-12-02/overlay-pairing.txt)

AC#7 已验证两端分别先提交修改与删除。对于本地先提交的删除，桌面要求共同基线对应的本地祖先提交跟踪过该路径，并且当前提交树已经移除它。[双向交接实测](../../evidence/2026-12-02/overlay-pairing.txt)

AC#4、#5、#8 已用两个网关进程和重载后的正式桌面验证。核对了离线期间连续改写、重连后的最终哈希、本地独有提交、清理抑制和新内容重新出现。AC#13 已验证等待本地提交期间保持文本预览，工作台手动 Pull 后预览与对应行一起清理。Aiao Code 编辑器的注入移除仍待联验。[重启实测](../../evidence/2026-12-02/overlay-pairing.txt)

AC#10 已用正式 Chromium 验证文本预览。64 KiB 区间可拼接还原跨边界的 UTF-8 字符，512 KiB 完整返回。大一字节的文件保留元数据，并显示预览上限。整文件交接策略等待 Q9。[边界实测](../../evidence/2026-12-02/overlay-pairing.txt)

AC#11 先前本机 30 次采样的 P95 为 103 ms。与全仓门禁同跑的一组 P95 为 836 ms，高于 500 ms 门槛。另取本机 30 次样本测得 P95 为 138 ms。最近一次在浏览器前后分别采集网关时钟，30 次样本的 P95 保守上界为 130 ms。局域网采样待完成。[延迟记录](../../evidence/2026-12-02/overlay-pairing.txt) · [校时原始样本](../../evidence/2026-12-02/overlay-clock-calibration.json)

AC#15 已用真实 Git 工作树和本机 Chromium 验证 HTTPS 与 SSH origin 匹配、切换分支、重新检查及全程零 GitHub 请求。远端 push 后仅手动 Fetch 会查询上游，工作台完成 Pull 后才清理改动行与删除行。AC#12 已验证本地先提交并 Push 后，远程仍保有原工作树改动，远程 Pull 后路径保持清理态。[配对实测](../../evidence/2026-12-02/overlay-pairing.txt)

AC#16 已验证本地工作树入口、克隆窗口和两个登记分支的离线读取。真实 Claude SDK 使用回环模型夹具，在选定空目录实际克隆后创建未推送提交。正式 Chromium 登记新的仓库、分支和 HEAD，并预填克隆窗口。真实授权设备及编辑器注入仍待验收。[工作台入口实测](../../evidence/2026-12-02/overlay-pairing.txt)

提交清理以真实 git 提交与重启场景验证。AC#9 与 [US-413](../../../../apps/aiao-vscode/requirements/stories/US-413-remote-code-echo.md) 同一交付批次（214 阶段 C）联合关闭：US-413 侧用假 overlay 通道独立验收，真实端到端证据只在本故事的 AC#9。

2026-12-02 已在 Aiao Code 的 Chromium 假通道验证 AC#6 的编辑器裁决和 AC#9 的文件树与编辑器更新。真实 OPFS 工作区保留本地草稿和远程候选，采纳远程版后可以重载读回。工作台接收事件到编辑器显示的本机 P95 为 253.57 ms，共 30 次。桌面网关、仓库身份传递、工作树写入范围和跨机仍待联合验收。[工作台验收](../../../../apps/aiao-vscode/requirements/stories/US-413-remote-code-echo.md) · [原始采样](../../evidence/2026-12-02/editor-remote-loopback.json)

同一假通道已复验重载后补齐断线期间的新版本，保存记录不包含远程文件体。更换配对或出现本地修订和暂存改动时，远程候选不会自动覆盖本地文件。实测仍不代替 AC#6、#9 的桌面接线验收。[重连采样](../../evidence/2026-12-02/editor-remote-reconnect.json)

## 技术笔记

- overlay 的文档粒度是「仓库 + 路径」，本地 RxDB 持有 overlay 集合；网关通过快照、版本增量与回执协议提供远程状态；桌面侧存进既有本地 SQLite（`DesktopFile` 之外的新集合，不进入 Finder 的虚拟磁盘投影）。
- 远程端捕获以 git 为真相源：未提交变更由 `git status --porcelain=v2` + `git hash-object` + `git rev-parse HEAD:<path>` 得出，不依赖文件系统事件；即时反馈可辅以会话转录中的文件写入事件，但 overlay 行的最终内容一律以工作树字节为准。协议第一期冻结「仓库 + 路径 + 版本 + 全内容」（增量 diff 二期再议）。
- **内容字节不进文档与变更日志**：本 fork 的变更日志 append-only、无 purge/compaction API，内容进日志就无法兑现「提交后清理」。元数据走同步，内容经外置载荷通道按需传输（`rxdb-plugin-p2p` 的 files 协议形态：manifest + 字节区间拉取）。
- 提交检测以 HEAD/索引变化为准：每轮心跳对每行 overlay 比对「新 HEAD 树中该路径 blob oid == overlay 内容 oid」，相等即判已提交；blob-oid 判定对 rebase/amend 稳健。清理是软删 + 定期清扫；删除同步先推后删，避免 LWW 下先删后推的复活时序。**任一端提交只推进本端 HEAD**，跨端以 git pull/push 交接；本地端清理心跳由桌面运行、远程端由网关运行。跨端复活抑制：清理时记录「已清理路径 + 内容 oid」，远程 HEAD 未前进且工作树字节未变时不重新捕获该路径。
- 仓库身份：`repoId` 按规范化 origin URL + 分支派生；远程工作树与本地 GitHub 工作台条目 / Aiao Code 项目的配对走同一身份。无 GitHub 远端的远程仓库：拒收同步并提示，或按只读回显处理（立项时二选一）。Aiao Code 的 github: 虚拟仓库会话（[US-406](../../../../apps/aiao-vscode/requirements/stories/US-406-github-remote-repositories.md)，提交直写 GitHub API、不推进远程机器 HEAD）不在本故事的清理判定范围内，回显目标会话资格见 [US-413](../../../../apps/aiao-vscode/requirements/stories/US-413-remote-code-echo.md)。
- 远程捕获范围受网关第二道闸约束（[ADESK-US-213](ADESK-US-213-remote-coding-client.md) AC#8 的目录白名单与敏感路径黑名单）：越界路径不捕获、不写入。
- 冲突语义对齐本仓库已接受的「同步冲突与 git 一致」决策：依托分支与工作树，冲突停在合并状态由用户裁决，不做 CRDT、不改进 LWW。引擎没有逐实体挂起冲突存储（`MERGE`/`DEFER` 整轮 fail-closed 回滚），v1 冲突走应用层：overlay 行冲突标志 + 裁决流，不依赖引擎 conflictResolver；overlay 行也避开默认 LWW（按 `createdAt` 决胜）。
- 复制通道、大文件上限与断线补齐的具体选型见 [远程编码客户端可行性研究](../../plans/remote-coding-client-feasibility.md)（RxDB 复制栈盘点一节：WS 直连网关 vs HTTP pull/push + SSE，立项时二选一）。
- 风险：内容哈希对重命名与 CRLF 的判定、`.gitignore` 外文件、大仓库变更捕获的性能；实现阶段以真实仓库规模验证。

## 实现文件

- 网关从操作者选定的工作树读取 origin、分支与提交，通过已配对连接提供仓库身份。[读取工作树](../../../gateway/overlay-repository.mjs)
- 远程编码窗口按本地 GitHub 工作树的 origin 与分支列出匹配项。网关已验证工作树快照、路径版本增量、回执和按版本读取字节区间。桌面已支持手动刷新、250 ms 实时更新、持久化和校验后预览。远端提交后，已通过本地提交树核对 blob 并清理相应行。本地先提交的路径也能清理，重开桌面后继续抑制相同内容。双向推送与手动拉取已在同一真实 Git 裸库通过验收。[网关实测](../../evidence/2026-12-02/overlay-pairing.txt)。[配对窗口](../../../apps/web/src/app/apps/coding/coding.ts)

## References

- [ADESK-EPIC-006 远程应用仿真与调度](../../epics/ADESK-EPIC-006.md)
- [ADESK-US-210 远程应用仿真与调度](ADESK-US-210-remote-app-simulation-and-scheduling.md)
- [ADESK-US-213 远程编码客户端](ADESK-US-213-remote-coding-client.md)
- [US-413 远程代码变更回显](../../../../apps/aiao-vscode/requirements/stories/US-413-remote-code-echo.md)
- [远程编码客户端可行性研究](../../plans/remote-coding-client-feasibility.md)
