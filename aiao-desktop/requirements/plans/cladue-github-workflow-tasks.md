# cladue 远程编码首版计划

2026-12-08 · `012-web-desktop-product`

远程主机上的 cladue 网关在操作者选定的 Git 工作树中执行编码。双方以同一个 GitHub 仓库和同一任务分支协作。远端推送提交后，桌面 GitHub Desktop 执行 Fetch / Pull，再用 Aiao Code 打开本地工作树。

## 需求与实施前基线

| 需求                                                                                                                                                                      | 实施前能力                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ADESK-US-210](../stories/application/ADESK-US-210-remote-app-simulation-and-scheduling.md) / [ADESK-US-213](../stories/application/ADESK-US-213-remote-coding-client.md) | 授权目标、网关配对、流式消息、提问、文件确认、取消与会话恢复已有实现。当前操作者网关把模型放在私有会话目录，`AIAO_OVERLAY_WORKTREE` 供仓库识别与回显读取。内置写入工具只在私有 `workspace/` 新建文件，另有 JavaScript 语法检查。真实任务仓库的编辑能力仍需接入。 |
| [ADESK-US-209](../stories/application/ADESK-US-209-github-opfs-workbench.md) / [ADESK-US-211](../stories/application/ADESK-US-211-git-terminal-workspace.md)              | 桌面 GitHub Desktop 已有克隆、分支、拉取和打开 Aiao Code 的共享工作区。复用现有 GitHub 入口。                                                                                                                                                                    |
| [ADESK-US-214](../stories/application/ADESK-US-214-working-tree-overlay-sync.md) / [US-413](../../../apps/aiao-vscode/requirements/stories/US-413-remote-code-echo.md)    | 未提交的磁盘变更已有桌面预览与 Aiao Code 注入的同机端到端记录。跨机时延仍待实测。首版发布验收走 GitHub 提交链路，这两条故事的剩余验收继续独立跟踪。                                                                                                              |

原始记录见 [US-213 验收](ADESK-US-213-evidence.md)、[US-214 验收](ADESK-US-214-evidence.md)。

## 实施顺序

1. **接入真实任务工作树。** 网关启动时由操作者指定独立 Git 工作树。校验工作树绝对路径、GitHub `origin`、已检出的任务分支和基线。模型可以读取项目文本并在用户确认后修改任务范围内的文件。工作树授权、敏感路径和越界校验在网关执行，会话转录与模型凭据留在网关自己的目录。先用临时仓库覆盖允许、拒绝、取消和写入后的 `git diff`。
2. **完成 GitHub 交接。** 远端审阅 diff 后提交并推送任务分支。cladue 显示仓库、分支、提交，以及打开已匹配工作树或进入克隆的入口。桌面从同一 `origin` Fetch / Pull，保留已有冲突处理，再用 Aiao Code 打开。每次验收核对远端提交、桌面 HEAD 和文件内容。首版由操作者控制提交和推送。
3. **复刻 Claude 桌面端 Code 工作区。** 启动台、菜单和窗口统一显示 `cladue`，沿用内置应用 ID。以本机 Code 页为参考，实现左侧会话与搜索、顶部会话和工作环境、底部输入、流式输出和原位授权卡、右侧仓库与变更。断线、失败、等待授权和完成状态均使用实际网关状态。按浅色、深色和窄窗口实测。
4. **接通模型与验收。** 现有 `.env` 有 `BASE_URL`、`KEY`，网关需要 `ANTHROPIC_BASE_URL` 和一种由供应商决定的鉴权变量（`ANTHROPIC_API_KEY` 或 `ANTHROPIC_AUTH_TOKEN`）。在网关启动边界显式映射，并验证上游的 Anthropic Messages 流式和工具调用。先用本地夹具跑网关与浏览器回归，再用一个指定的 GitHub 验收分支跨机实测，从一条真实需求开始，经授权编辑、提交推送、桌面拉取，到 Aiao Code 显示内容。记录分支、两侧提交 SHA 与涉及文件。

## 2026-12-08 验证记录

- 本机配置的真实模型完成流式回复。在独立测试工作树中读取 `answer.js`，发起一次写入确认，经允许后将 `41` 改成 `42`。操作通过 `git diff` 核对。
- 本机 HTTPS Chromium 运行正式桌面与 Aiao Code 构建，使用真实模型完成 `answer.js` 的授权编辑。确认前工作树值为 `41`，批准写入后为 `42`。经本机 GitHub API 夹具与裸仓库提交、推送和拉取后，Aiao Code 显示 `42`，且本地提交树的文件 SHA-256 为 `a2098bd92b10bf8b816d24b7556b1ce8c49a879d130489065ef1051c17e042f6`。验收分支为 `tasks/cladue-live-model`，远端基准为 `ec47ffae635f8e31bc1aa953772ba2108399d077`，远端提交为 `977c898e5b179182b9b0c59542422881511da4a1`，桌面 HEAD 为 `7f8806eda384edb25d756cd8aeee971098e2486c`。
- 正式桌面和 Aiao Code 构建通过 GitHub API 夹具与本地裸仓库的交接回归。远端工作树经 cladue 确认修改文件，操作者提交并推送。桌面 Fetch / Pull 后，在编辑器核对文件内容，并对比本地提交树中的文件 SHA-256。夹具分支为 `main`，远端提交 `15ce587fe7333d702e8f1e7a9b9c6abefaa3ff2f`，本地提交从 `603ab9a24217d7806629b68b508209d4e1c53669` 前进到 `da396ace67b60067ca262dd92c40b0ebcb52074e`。[浏览器回归](../../gateway/browser/overlay-host/cladue-github.spec.mjs)
- 编码入口缺少固定配对码时拒绝启动。本机交互终端从私有 `.env` 启动，实测同一个码可在首次配对、撤销后重新启用及进程重启后使用。每次配对签发独立的限时会话凭据。[网关配置](../../gateway/README.md#使用固定配对码)
- 浏览器回归切换了浅色和深色外观，并将 cladue 窗口缩到 640 px。在该尺寸下检查了会话自动加载、`Ctrl/⌘+K` 搜索、新建及回放。回归同时核对实时和历史回复的 Markdown 标题、链接、代码块，以及工作树文件的真实增删差异和编辑后的写入内容。
- 同机回归中用户从授权卡修改提案，提交并推送后由 GitHub Desktop 拉取，在 Aiao Code 打开已批准的内容，并核对本地提交树中的文件 SHA-256。远端提交为 `f1da921c46d8b687d2e7682ae59ea0fbe511ed05`，本地提交从 `a45de76cfe001a454f3c59441bff37dc039bc6fc` 前进到 `c656f893cbcece03a5e1ed4062fdb0f54a5daaf8`。[浏览器回归](../../gateway/browser/overlay-host/cladue-github.spec.mjs)
- 本机流式文本到界面更新时间的 P95 为 3.32 ms，文件授权回调到确认卡可见的 P95 为 23.89 ms。两项各采样 30 次。
- 同机 HTTPS 验收通过固定配对码连接网关。桌面使用生产来源，浏览器将该来源的资源请求路由到本机构建，Aiao Code 沿用现有的受信宿主规则。测试中能从「更改」打开已批准文件与当前提交之间的逐行差异，提交后刷新列表为空，随后从 GitHub API 夹具拉取并在 Aiao Code 核对文件。远端提交为 `1d64456c3d8c520dffe4cf9b47c5c69f0f5bbd41`，桌面提交为 `9706fa6ad48683ca782008b9fc55b8752e51d617`。[HTTPS 交接回归](../../gateway/browser/overlay-host/cladue-github.spec.mjs)
- 本机 Chromium 回归验证同一桌面页面内关闭、重开窗口可继续处理原授权，已选会话和输入草稿也可恢复。模拟 WebSocket 中断后复用原配对凭据恢复部分回复，界面只展示一份恢复内容。继续原对话时，真实 SDK 发出的模型请求包含中断前的原提示。[窗口与续聊回归](../../gateway/browser/remote-coding.spec.mjs)
- 会话标题栏支持重命名。Chromium 回归覆盖键盘进入编辑、Esc 取消并还原焦点、Enter 保存和重新加载会话列表。网关进程重启回归验证标题仍保存在原会话，回放和续聊仍使用同一个会话 ID。[窗口回归](../../gateway/browser/remote-coding.spec.mjs) · [网关重启回归](../../gateway/restart.spec.mjs)
- 会话搜索按标题查找网关上的历史，每页最多 20 项。Chromium 回归在旧会话之后加入 21 个会话，验证先从普通列表排除旧会话，再搜索标题、打开回放并续聊。进程重启回归也验证了跨页搜索、大小写无关的匹配，以及恢复原会话后模型请求仍带有旧提示。[窗口回归](../../gateway/browser/remote-coding.spec.mjs) · [网关重启回归](../../gateway/restart.spec.mjs)
- Chromium 回归验证旧会话与新会话各自恢复草稿。通过搜索打开旧会话时也能找回原草稿，发送后新会话草稿仍可恢复。会话单测覆盖网关拒收时保留草稿和续聊目标。[浏览器回归](../../gateway/browser/remote-coding.spec.mjs)
- 本机 HTTPS 浏览器回归覆盖从 cladue 进入「设置 → 远程目标」登记目标，从输入区切换环境，以及取消后恢复草稿和键盘焦点。选定第二个网关后发送首条任务，核对第二个网关的模型请求和窗口回复。[远程目标回归](../../gateway/browser/remote-targets.spec.mjs)
- Chromium 在 640 px 深色窗口通过键盘打开「文件」、按路径过滤、预览远程工作树的已批准内容，并在 Esc 关闭时恢复入口焦点。随后同一用例核对改动差异、远端提交、GitHub Desktop 拉取及 Aiao Code 内容。网关单测覆盖 Git 索引范围、过期 HEAD、已换分支和不可预览的路径。[浏览器回归](../../gateway/browser/overlay-host/cladue-github.spec.mjs) · [工作树测试](../../gateway/coding-worktree.spec.mjs)
- 浏览器回归核对从文件预览向当前草稿添加 `@路径`、达到消息上限时禁用按钮，以及发送后 SDK 收到带引用的消息。另用私有 `.env` 配置的模型读取临时 Git 工作树里的引用文件，并返回文件内的标记。
- Chromium 验证从 cladue 的「更改」打开本地旧版本，远端提交推送后经 GitHub Desktop 拉取，再从「文件」定位到更新后的内容。同一个 Aiao Code 窗口保留了另一个文件的未保存草稿。[浏览器回归](../../gateway/browser/overlay-host/cladue-github.spec.mjs)
- Chromium 核对工作区面板分别显示实际本地 HEAD 和已整合的上游提交。远端产生新提交时，面板提示版本不同。GitHub Desktop 拉取后，面板更新为已整合，并在 Aiao Code 打开新内容、保留本地草稿。[浏览器回归](../../gateway/browser/overlay-host/cladue-github.spec.mjs)
- 本机 Chromium 从空白桌面配对，在 cladue 打开克隆窗口，核对预填的仓库和 `tasks/cladue-handoff` 分支。桌面检出 `main` 后，cladue 立即取消匹配。再次通过克隆入口回到原任务分支后，复用已有工作树，并完成远端修改、提交、拉取和编辑器核对。[浏览器回归](../../gateway/browser/overlay-host/cladue-github.spec.mjs)
- GitHub Desktop 冒烟核对新分支的首个上游提交确实以当前分支历史中对应的提交为父提交。[GitHub Desktop 冒烟](../../apps/e2e/src/groups/github-app.mjs)

- Chromium 验证普通、思考和详细三档对话视图，覆盖工具卡默认折叠、键盘展开、`Ctrl+O` 切换及历史回放。重启恢复后仍可展开中断工具的详情。串行回归中，文本到界面 P95 为 5.57 ms，文件授权回调到可见控件 P95 为 25.25 ms，两项各采样 30 次。[对话回归](../../gateway/browser/remote-coding.spec.mjs) · [流式回归](../../gateway/browser/text-latency.spec.mjs) · [重启回归](../../gateway/browser/restart.spec.mjs)

- Chromium 用 32 条历史消息验证打开会话时定位到最近 20 条。向上加载后仍显示原来位置的消息，最新消息只出现一次。网关测试覆盖新旧分页请求，浏览器重连回归核对部分回复恢复。[会话回归](../../gateway/browser/remote-coding.spec.mjs) · [网关分页测试](../../gateway/chat-socket.spec.mjs)

- SDK 回归覆盖首轮取消、模型拒绝及保存转录后的续聊，并核对续聊请求携带首轮上下文。Chromium 验证工作树会话取消后直接续聊，以及「新建」使用独立上下文。只有交付记录的会话仍可查看回放，网关会拒绝对这类记录续聊。[网关续聊测试](../../gateway/turn-channel.spec.mjs) · [工作树浏览器回归](../../gateway/browser/overlay-host/cladue-github.spec.mjs)

- Chromium 在 640 px 深色窗口验证输入框的 `@` 路径补全。方向键选择候选项，Enter 插入引用，Esc 关闭候选列表，鼠标可在草稿中间插入路径。发送后，网关收到带路径的任务，GitHub Desktop 拉取后可在 Aiao Code 核对文件。[浏览器回归](../../gateway/browser/overlay-host/cladue-github.spec.mjs)

- 本机 HTTPS 浏览器回归验证切换环境时，输错配对码或取消正在进行的配对，原会话与草稿仍可继续使用。新网关就绪后，首条请求只带新环境的任务。网关测试验证编码通道分离或连接关闭时，旧回显宿主页断开且旧票据失效。[环境切换回归](../../gateway/browser/remote-targets.spec.mjs) · [网关回显测试](../../gateway/chat-socket.spec.mjs)

## 真实双机验收

1. 确认验收仓库和允许推送的任务分支。在远程主机检出该分支，将工作树、含固定配对码的私有模型配置和 TLS 参数交给操作者网关。[网关启动配置](../../gateway/README.md#已授权局域网目标)
2. 在另一台机器打开受验的桌面构建，登记并授权网关，用固定配对码连接。在 cladue 工作区核对仓库、任务分支和远端提交。在桌面的 GitHub Desktop 打开本地工作树或克隆该分支。
3. 用 cladue 修改一个约定的测试文件，批准改动后由远端操作者审阅、提交并推送。桌面用 GitHub Desktop 执行 Fetch / Pull，从 cladue 打开该文件，在 Aiao Code 核对内容。记录仓库、分支、远端提交、本地 HEAD 和文件相对路径。

仍待指定验收仓库、可推送的任务分支和第二台机器上的网关地址。
