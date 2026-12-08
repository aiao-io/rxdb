# ADESK-US-213 远程编码客户端验收记录

[用户故事](../stories/application/ADESK-US-213-remote-coding-client.md)

AC#1～3、#9 已通过阶段 A 本机验收：空列表和已有历史、连接被拒后的原因与重试、文本按序出现、取消后模型流停止且界面退出运行中。[正式构建浏览器断言](../evidence/2026-12-02/coding-local-flows.txt)

AC#4 本机正式桌面可用键盘展开和收起模型公开提供的摘要，正文和工具状态独立展示。完成后从历史列表打开仍可折叠；回复中途重启网关也能回放已送达的摘要。[SDK、SQLite 和浏览器记录](../evidence/2026-12-02/coding-thinking.txt)

AC#5、#7 已验证本机问答工具的进行中状态、输入、成功和拒绝摘要。等待 60 秒后，模型收到超时原因，桌面收回过期表单；文件和命令工具的验收见下文。[工具卡与超时记录](../evidence/2026-12-02/coding-tool-outcomes.txt)

AC#6 已通过本机成功、模型拒绝后继续提交与取消的浏览器验收。[回合结果和用量](../evidence/2026-12-02/coding-model-failure.txt)

AC#10 本机回放与续聊已验证。历史按回合显示工具结果、成功或失败状态、用量及失败原因。阶段 A 的 AC#1～#10、#13 和 #15 本机档、#17 已通过。[本机阶段 A 验收](../evidence/2026-12-02/coding-stage-a.txt) · [延迟样本](../evidence/2026-12-02/coding-stage-a-latency.json)。[跨连接回放](../evidence/2026-12-02/coding-history.txt) · [本机续聊记录](../evidence/2026-12-02/coding-resume.txt)。操作者启用历史留存后，网关被强制终止，重启后可重新配对并续聊已完成的会话；下一次模型请求含有先前的提示与回答。

2026-12-05 补验真实生产 Web 来源：本机 Google Chrome 在未修改的默认站点权限下，从 `https://desktop.aiao.io` 直连只监听 `127.0.0.1` 的网关，验证一次性配对、WebSocket 收发、精确来源拒绝和撤销断线。模型为本机替身。本结果属于本机档，不关闭异机 LAN 条目。[生产来源回环验收](../evidence/2026-12-05/production-web-loopback.json)

网关支持在操作者指定的私有 IPv4 接口使用 TLS。回环测试验证了证书目标、来源、HTTPS 配对、WSS 授权与撤销。跨机验收仍待真实授权设备。[加密入口记录](../evidence/2026-12-02/gateway-tls.txt)

AC#11 已验证登记目标在编码窗口显示机器名、系统和地址，并与配对连接关联。当前实测为回环目标。[登记到编码窗口的实测](../evidence/2026-12-02/remote-target-session.txt)。[`codingEnvironment.registerRemote` 冒烟](../../apps/e2e/src/groups/coding-environment.mjs)覆盖配对页按 Esc 关闭目标下拉后，首次点击即可重新打开环境菜单。

AC#12 本机流式回复中途终止网关，新进程拒绝旧凭据。重新配对后，桌面回放含已送达的文字，能区分用户主动取消、模型拒绝和网关意外退出；撤销配对中止的回合也不会误报为用户取消。等待文件授权时进程被终止，重新配对后按调用 ID 显示中断工具卡，过期确认已失效。[文件权限中断回归](../evidence/2026-12-02/coding-tool-replay.txt)。已登记的回环目标在回复中断后重新配对，客户端自动定位原会话并恢复部分文字和中断状态。跨机事件追赶仍待复验。 已补[局域网操作步骤](lan-acceptance-kit.md#在途编码会话恢复us-213-ac11--12)：B 机回环替身可稳定保持第二轮在途，不依赖模型输出快慢；[夹具红绿及监听边界](../evidence/2026-12-05/lan-recovery-fixture.json)已验证，不计会话恢复通过。[同一目标重连](../evidence/2026-12-02/remote-target-catchup.txt)。[进程与桌面回归](../evidence/2026-12-02/coding-gateway-restart.txt)

2026-12-08 补验本机浏览器回连。关闭并重开 cladue 窗口后可处理原授权，保留已打开的会话与输入草稿。模拟 WebSocket 双端中断后，以原配对凭据重连，回放保留已送达正文并标为中断。续聊请求携带原对话内容。[Chromium 窗口与续聊回归](../../gateway/browser/remote-coding.spec.mjs)

AC#13 本机档 30 个样本的 P95 为 1.30 ms。macOS Chromium 与同机 Linux 容器之间的 30 个样本，按 16 次校时计算的 P95 保守上界为 10 ms。真实双设备局域网档待测。[本机样本](../evidence/2026-12-02/coding-text-latency.json) · [跨系统样本](../evidence/2026-12-02/gateway-container-network.json)

AC#7、#8 本机文件请求支持修改名称和内容、填写拒绝原因、按连接和对话记住单个文件名。网关在授权及实际创建时核对参数，只能在私有工作目录新建文件。已验证敏感名、上级目录、符号链接、覆盖与重复授权的拒绝路径。命令工具运行 `node --check`，桌面修改目标文件后可确认执行，工具结果返回同一回合。三轮 SDK 请求验证了许可仅在当前连接和对话内按操作和文件名复用。[命令验收](../evidence/2026-12-02/coding-script-permission.txt)。[文件裁决与正式桌面回归](../evidence/2026-12-02/coding-file-permission.txt)

AC#15 本机 30 次文件权限请求从 `canUseTool` 到控件完整进入可视区域的 P95 为 25.91 ms。局域网档（AC#16）待测。[逐样本记录](../evidence/2026-12-02/coding-permission-latency.json)

AC#15 本机 HTTP 和 WebSocket 均已验收。已配对长连接在租期结束时主动关闭，旧凭据重连被拒；撤销配对还会停止已发出的模型请求。[配对、到期与撤销实测](../evidence/2026-12-02/coding-lease-expiry.txt)

验收证据：[正式桌面 Chromium 回归](../evidence/2026-12-02/coding-browser-test.txt)从启动台打开单窗口，经回环 HTTP 配对与 WebSocket 驱动真实 SDK 子进程，验证错码重试、问答、最终用量、取消与撤销。模型端为本机夹具，不代表付费模型、远程部署或历史恢复通过。

[阶段 A 驱动记录](../evidence/2026-12-02/claude-driver-test.txt)验证真实 SDK 子进程的文本增量、提问应答或拒绝、工具事件配对、用量、失败和取消；模型端为回环夹具，不是桌面端到端证据。[阶段 A 本机配对记录](../evidence/2026-12-02/gateway-test.txt)只覆盖 HTTP 配对与会话探测，不证明浏览器或引擎已接通；阶段 B 的远程验收在真实远程目标上执行，不以本机模拟代替。

2026-12-05 用同机回环完整跑通 LAN 套件：SDK 文本和文件许可各 30 个样本，P95 分别为 4.99 ms 和 21.25 ms；前后合计 16 次校时，采用 3 ms 偏差上界。模型为替身；AC#14、#16 仍需异机局域网实测。[原始样本与校时](../evidence/2026-12-05/lan-latency-loopback-onrender.json)

## Claude Desktop Code 交互对照

2026-12-08，两端均选择现有 `rxdb-012-web-desktop-product` 仓库，不新建项目或工作树。都用 `deepseek-v4-pro`、High 发起主题选择题，未要求读取或修改项目文件。

| 观察项      | 本机 Claude Desktop `18.35363.2` → Code                  | 本机 cladue 正式构建 + 隔离网关                                                       |
| ----------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Environment | Local，显示项目目录；未勾选 Worktree，权限为 Manual      | 显示同一项目路径、实际隔离工作目录、模型、权限模式和 Claude Code 版本；不扩大工具权限 |
| Context     | 请求中约 70K / 400K，结束后约 81.6K / 400K，展开可看分类 | 运行中等待明细，结束后 SDK 快照为 2,425 / 1,000,000；回放显示同一快照                 |
| 对话        | 在选择题中选 Dark，回复 `You chose the Dark theme.`      | 真模型同样请求 Light / Dark；选 Dark 得到相同回复，回放包含提问和回答                 |
| 刷新        | 不比较原生登录机制                                       | 没有重新输入配对码；刷新后自动配对并成功打开原对话                                    |

两边的模型请求均为实发；cladue 使用仓库已有的 Anthropic 兼容模型配置，不借用 Claude Desktop 的会话、设置或登录凭据。快照取 Agent SDK `getContextUsage({ detail: 'summary' })`，分类为估算，不触发额外的 token-count 请求。两端加载的工具与系统上下文不同，窗口上限以各自运行时报告为准。没有快照时界面不复用上一回合的数值。

自动回归与实测分开：[Chromium 对话与详情回放](../../gateway/browser/remote-coding.spec.mjs) 使用真实 SDK 与本机替身模型，验证工具前后正文、公开思考摘要与工具卡的顺序，并比对回放的 Context。[键盘与 Axe 检查](../../apps/e2e/src/groups/coding-environment.mjs) 覆盖右栏展开、收起及焦点。

### 新会话、工作文件夹与历史

在同一版本的 Claude Desktop Code 实际打开 New、Folder 和 Search：新会话标题在顶栏，最近环境在主区，环境与文件夹在底部输入区；Folder 菜单有 Recent 和 Open folder…；Search 在独立面板里展示最近会话，侧栏可按 Folder 分组。

cladue 采用相同的入口位置，新会话默认收起仓库详情。工作文件夹菜单只列网关授权的 Git 仓库，不能用浏览器打开任意宿主机路径；任务工作树仍由网关隔离。侧栏与独立搜索面板以当前文件夹为准，搜索按标题，更新时间来自网关的历史记录；不混入其他文件夹或原生 Claude Desktop 会话。

用正式构建和隔离网关选原有 `rxdb-012-web-desktop-product`，实发 `deepseek-v4-pro`（High）：选 Dark 收到 `You chose the Dark theme.`；刷新后自动配对并恢复文件夹，不点刷新历史即可看到会话，按标题检索、打开后找回原提问与回答。点 New 回到同一文件夹，既有记录仍留在侧栏。[多文件夹专项回归](../../gateway/browser/projects.spec.mjs) 使用真实 SDK 与本机替身模型，另验草稿和记录不串、键盘选择、搜索焦点及回放。

### 会话内的环境、上下文和正文

2026-12-09 用本机 Claude Desktop `18.35363.2` 的 Code 无障碍树核对了会话布局。Environment 主区显示机器、目录和分支，Context 在右栏提供用量和分类，同时可从输入框旁进入。cladue 的会话详情与仓库工具各有入口。运行时信息可在 Environment 内展开，输入区的 Context 可聚焦右栏明细。首轮前、运行中、历史没有快照分别有明确状态。

用正式构建和隔离网关在 `rxdb-012-web-desktop-product` 实发 `deepseek-v4-pro`（High），验证 Markdown 标题、列表、JSON 代码块、主题选择题与最终回答。Context 显示 2,425 / 1,000,000（0.2%），和发送按钮同排。刷新并打开历史，目录、分支、正文顺序和 Context 数值一致。

[键盘和 Axe 回归](../../apps/e2e/src/groups/coding-environment.mjs)覆盖首轮前打开 Context、Esc 回焦、折叠运行时明细，以及旧网关缺快照时清除上一轮用量。[网关浏览器回归](../../gateway/browser/remote-coding.spec.mjs)用真实 SDK 和替身模型验证工具与正文的顺序、剪贴板及会话回放。

### 工作区浮层与项目文件清单

2026-12-09 在本机 Claude Desktop Code 和 cladue 选择 `rxdb-012-web-desktop-product`，用 `deepseek-v4-pro`（High）实发同一句「这个项目有什么文件」。Claude Desktop 的无障碍树显示列目录的折叠活动摘要在正文前。cladue 的普通视图把文件枚举收成可展开的「已列出项目文件」，下方显示 Markdown 标题、列表和行内文件名。刷新并自动配对后可以打开历史，找回原提问和文件清单。

工作区从输入框下方的工作文件夹旁打开，仓库地址、分支、检出和同步操作集中在浮层。实发会话中打开前后的对话宽度一致。[多文件夹回归](../../gateway/browser/projects.spec.mjs)覆盖同题的工具摘要、文件列表与历史回放，并验证 Esc、点空白关闭及焦点返回。[键盘与 Axe 检查](../../apps/e2e/src/groups/coding-environment.mjs)覆盖键盘打开和 Tab 循环。[宿主项目回归](../../gateway/browser/overlay-host/cladue-github.spec.mjs)覆盖窄窗口、切换宿主项目以及检出和同步。
