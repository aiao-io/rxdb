---
id: ADESK-US-215
title: 远程终端
status: In Progress
priority: High
epic: ADESK-EPIC-006
created: 2026-12-01
updated: 2026-12-03
tags: [application, remote, terminal, gateway, shell]
dependsOn: [ADESK-US-213]
capabilities: []
---

# 用户故事：远程终端

## 作为/我想要/以便

**作为** 需要在远程主机上跑命令、构建与测试的 Aiao Desktop 用户
**我想要** 在桌面的 Terminal 应用里连接远程目标，运行真实命令并看到按序流式输出，能交互（键盘、TTY 尺寸、中断）
**以便** 不离开桌面就完成远程主机上的全部编程工作——改代码之外，还要能跑起来。

具体症状：现有 Terminal 只跑本机页面里的运行时（Vivari，[D-09](../../decisions.md#d-09终端按需复制磁盘)），没有连接远程目标的能力；[ADESK-US-213](ADESK-US-213-remote-coding-client.md) 的聊天客户端明确不含终端。远程主机上的命令执行是「完美控制远程主机编程」闭环的缺口：远程编码客户端（Claude 会话）+ Aiao Code（编辑回显）+ 本故事（命令执行）+ GitHub 工作台（版本同步）共同组成桌面现有软件里的远程控制面。

## 范围边界

### In Scope

- **远程目标连接**：Terminal 应用里选择已登记的远程目标，打开远程 shell；连接经 [ADESK-US-213](ADESK-US-213-remote-coding-client.md) 交付的 agent 网关（shell 通道），不新开独立连接通道。
- **命令执行与输出**：命令在远程主机执行，输出按序流式回传显示；标准错误与标准输出按现有终端样式呈现。
- **交互**：键盘输入、TTY 尺寸变化（窗口缩放）与中断（Ctrl+C）作用于远程命令；粘贴行为与本地终端一致。
- **标识与区分**：远程 shell 明确标出远程目标身份，与本地终端在视觉上可区分；连接失败显示原因与重试入口。
- **断线恢复**：连接中断后重连，输出追赶不丢；不可恢复时状态明确。
- **低延迟**：按键到回显、命令输出到显示的低延迟验收（见 AC#6、AC#7 的口径）。
- **键盘、读屏与双语**：远程终端界面提供键盘等效操作与读屏可达（终端输出本身不在读屏承诺内），文案随 [ADESK-US-132](../desktop/ADESK-US-132-desktop-i18n.md) 与 D-29 中英双语。
- **权限边界**：远程 shell 只允许在隔离的低权限 OS 环境中运行；隔离不可用时不得启动，不能靠过滤命令文本保护宿主。

### Out of Scope

- 终端标签页的远程会话布局恢复与多标签并行远程会话（沿用 Terminal 现有标签能力即可，远程会话布局恢复另行立项）。
- 远程图形界面与远程浏览器（[ADESK-US-210](ADESK-US-210-remote-app-simulation-and-scheduling.md) 的远程网络场景）。
- 在终端里直接编辑远程文件（编辑经 Aiao Code 回显与 [ADESK-US-214](ADESK-US-214-working-tree-overlay-sync.md) 的 overlay 同步承接）。
- 未经授权的远程目标、任意公网代理与隐藏转发。

## 交付阶段

| 阶段 | 范围                   | 关闭判据                             | 依赖                                       | 状态 |
| ---- | ---------------------- | ------------------------------------ | ------------------------------------------ | ---- |
| A    | 本机网关远程 shell     | AC#1～AC#4（AC#1 验本机/回环目标档） | US-213 阶段 A                              | ✅   |
| B    | 登记目标接入与断线恢复 | AC#5、AC#7（局域网档）               | 阶段 A；ADESK-US-210 阶段 A；US-213 阶段 B | ⚠️   |

## 验收标准

| #   | 前置条件                                             | 操作                       | 预期结果                                                                                                                                                                                                                                                                                                                                                                       | 状态 |
| --- | ---------------------------------------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- |
| 1   | 已登记远程目标且网关可达                             | 在 Terminal 打开远程 shell | shell 在远程主机执行命令，输出按序流式显示，命令结果与在远程主机本地执行一致                                                                                                                                                                                                                                                                                                   | ⚠️   |
| 2   | 远程 shell 与本地终端并存                            | 查看两者标识               | 远程 shell 标出远程目标身份，与本地终端可区分                                                                                                                                                                                                                                                                                                                                  | ✅   |
| 3   | 远程 shell 运行中                                    | 缩放窗口、按 Ctrl+C        | TTY 尺寸变化对远程命令生效；中断作用于远程命令并显示状态                                                                                                                                                                                                                                                                                                                       | ✅   |
| 4   | 远程命令超出网关允许范围（如访问敏感路径）           | 在远程 shell 执行          | 操作系统隔离拒绝访问且终端反馈失败；隔离不可用则拒绝创建 shell                                                                                                                                                                                                                                                                                                                 | ✅   |
| 5   | shell 会话进行中连接中断、网关重启                   | 重连并继续                 | 输出追赶不丢；不可恢复的会话有明确状态与处理入口                                                                                                                                                                                                                                                                                                                               | ✅   |
| 6   | 远程 shell 运行中，产生交互与输出（单条输出 ≤ 4KiB） | 观察按键回显与输出延迟     | 按键到回显渲染完成、命令输出到显示：P95 ≤ 200ms（本机档）。口径：起算点=浏览器收到 keydown 事件/输出事件（`performance.now`）、终点=xterm 渲染完成回调；本机档两端同机，不涉时钟同步。采样：连续 30 次升序取第 95 百分位，离群值不剔除、网络中断样本单列不计入。阈值来源：预算（用户可感知上限），超过即失败。环境：桌面正式构建 Chromium + 本机 Docker 隔离 PTY（版本记证据） | ✅   |
| 7   | 同上（局域网档，阶段 B）                             | 观察按键回显与输出延迟     | 按键到回显渲染完成、命令输出到显示：P95 ≤ 300ms（局域网档）。口径：起算点=网关收到按键/命令输出（B 机网关时间戳）、终点=界面渲染完成（A 机浏览器），跨机用 LAN 套件的时钟偏移校准折算（往返偏移估计，偏移上界记证据）；xterm 渲染回调探针随套件终端段实现。采样、阈值来源、超过即失败同 AC#6。环境：A/B 两机同局域网（机型与版本记证据）                                       | ⚠️   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

在仓库根运行 `pnpm nx run aiao-desktop:gateway-test` 和 `pnpm nx run aiao-desktop:gateway-shell-browser-test`。用 Docker 配置复验实际 PTY、本机延迟和网关重启时的容器回收。局域网时延需在授权的异机目标上采样。[网关配置](../../../gateway/README.md#远程终端) · [验收记录](../../plans/ADESK-US-215-evidence.md)

## 技术笔记

- 网关的 shell 通道与聊天通道共用同一条 WebSocket（[ADESK-US-213](ADESK-US-213-remote-coding-client.md) 的网关设计），输出用结构化信封 + 原始输出流承载；Terminal 复用现有 xterm 组件与本地终端的交互框架（键盘、粘贴、缩放），只替换执行后端。
- 借鉴 cc-web（MIT）的 PTY 管理经验：每会话一个 shell、scrollback 回放、设备应答去重；但经网关协议承载，不解析终端序列拿状态（状态一律来自结构化事件）。
- 与 [ADESK-US-214](ADESK-US-214-working-tree-overlay-sync.md) 的衔接：远程 shell 里改的文件由 overlay 捕获（git 为真相源），与本地终端 → 工作区同步（[US-408](../../../../apps/aiao-vscode/requirements/stories/US-408-browser-terminal.md)）是同构的「外部变更」来源。

## 实现文件

- [Terminal 界面与会话](../../../apps/web/src/app/apps/terminal/terminal.ts) · [终端协议](../../../apps/web/src/app/apps/terminal/remote-terminal-session.ts)
- [配对连接管理](../../../apps/web/src/app/services/gateway-connections.ts) · [网关终端通道](../../../gateway/shell-channel.mjs) · [Docker 隔离运行时](../../../gateway/docker-shell-runtime.mjs)

## References

- [ADESK-EPIC-006 远程应用仿真与调度](../../epics/ADESK-EPIC-006.md)
- [ADESK-US-213 远程编码客户端](ADESK-US-213-remote-coding-client.md)
- [ADESK-US-214 工作区未提交变更回显与提交清理](ADESK-US-214-working-tree-overlay-sync.md)
- [ADESK-US-210 远程目标登记、能力声明与连接会话](ADESK-US-210-remote-app-simulation-and-scheduling.md)
- [远程编码客户端可行性研究](../../plans/remote-coding-client-feasibility.md)
