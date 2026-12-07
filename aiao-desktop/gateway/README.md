# US-213 编码网关

从桌面「远程编码 / Remote Coding」窗口连接本机网关。浏览器只接触一次性配对码和限时会话凭据，不接触模型 API key。发送消息或回答后，网关会请求 Claude，可能产生费用。默认发送会新建对话。在回复下选择「继续这段对话」后发送，Claude 会收到该对话的既有上下文。当前网关支持本机文本、提问和经确认的新建文件和 JavaScript 语法检查。模型提供的公开思考摘要可以单独展开，在会话历史中也可查看。

### 本机试用

1. 在仓库根运行 `pnpm nx run aiao-desktop-web:serve-static`，浏览器打开 `http://127.0.0.1:4411`。`localhost` 和 `127.0.0.1` 是不同来源。
2. 在另一个交互终端中通过自己的密钥管理方式设置 `ANTHROPIC_API_KEY`，运行 `node aiao-desktop/gateway/operator-cli.mjs`。直接启动操作者进程，不通过任务运行器或日志重定向。默认仅允许上述桌面来源；如用开发服务器，需要在启动网关前把 `AIAO_DESKTOP_ORIGIN` 设置为该桌面的精确 Origin。
3. 在启动台打开「远程编码」，输入终端显示的回环端口和一次性配对码。配对码 60 秒有效，只能兑换一次。连接后发送消息，按提示作答或拒绝，可取消正在执行的请求。提问等待 60 秒后会自动拒绝。工具卡显示原问题和交给模型的结果摘要。
4. 在操作者终端按回车换新配对码，输入 `revoke` 立即断开已有会话并签发新码，输入 `quit` 停止网关并删除本次临时目录。换码本身不撤销当前连接；新码成功兑换会替换旧会话。关闭窗口主动断连，刷新页面清空对话视图。在同一网关重新配对后，可从会话历史选择旧对话并继续。默认使用临时目录，网关正常退出时清理。

#### 使用自定义模型 Base URL

在 macOS 的 zsh 终端中，从仓库根运行下面的命令。输入供应商给出的 Anthropic Base URL 和 API Key。Base URL 保留供应商指定的路径前缀，网关会将它交给 Claude Code，由 SDK 发起 `/v1/messages` 流式请求。远程地址使用 HTTPS，本机回环地址可用 HTTP。

```zsh
(
  unset ANTHROPIC_AUTH_TOKEN
  read -r 'ANTHROPIC_BASE_URL?Anthropic Base URL: ' &&
    read -rs 'ANTHROPIC_API_KEY?API Key: ' &&
    printf '\n' &&
    export ANTHROPIC_BASE_URL ANTHROPIC_API_KEY &&
    node aiao-desktop/gateway/operator-cli.mjs
)
```

按供应商要求选择鉴权方式。`ANTHROPIC_API_KEY` 对应 `x-api-key`，`ANTHROPIC_AUTH_TOKEN` 对应 `Authorization: Bearer`，每次启动设置其中一个。上游须支持 Anthropic Messages 流式协议及 SDK 请求的模型。留空 Base URL 时使用 SDK 默认端点。配对后发送一条短消息，看到流式回复和 token 用量即可确认实际模型链路。

文件确认卡显示文件名与完整内容。可修改后允许创建，也可填写原因并拒绝。网关只在自身 `workspace/` 子目录新建单层文件，单文件上限 8192 字节，已存在的文件保留原样。「记住」仅对当前连接、当前对话和该文件名生效。断开后需要重新批准。临时网关正常退出时一并清理文件。检查脚本时可修改目标文件名，网关通过 `node --check` 对私有目录里的 `.js`、`.mjs` 或 `.cjs` 文件做语法检查。创建和检查各自记忆许可。

需要跨重启保留会话时，操作者在启动前将 `AIAO_CODING_HISTORY_ROOT` 设为本机账户的私有绝对目录。网关按桌面来源建立子目录，启动时显示路径。下次以相同来源和历史目录启动，重新配对后可从「会话历史」打开并继续对话。每个来源的历史目录同时只允许一个网关使用。要删除保留的记录，先退出网关，再删除终端显示的对应子目录。

### 用线上桌面连接本机

如果浏览器也运行在网关所在的机器上，可以直接打开 `https://desktop.aiao.io/`，无需启动本地静态页面。在启动网关前设置 `AIAO_DESKTOP_ORIGIN=https://desktop.aiao.io`，其余按本机试用步骤操作。在「远程编码」填写终端显示的端口与一次性配对码；保持默认回环监听，不设置 `AIAO_GATEWAY_BIND`，不做端口转发。

[本机 Chrome 实测](../requirements/evidence/2026-12-05/production-web-loopback.json)在默认权限下完成配对、收发和撤销，无需手动授权。这不代表其他浏览器或局域网目标不需要浏览器授权。

### 已授权局域网目标

在目标机器的交互终端设置下列环境变量，再运行 `node aiao-desktop/gateway/operator-cli.mjs`。默认启动方式仍使用回环 HTTP。

| 环境变量              | 内容                                                                     |
| --------------------- | ------------------------------------------------------------------------ |
| `AIAO_DESKTOP_ORIGIN` | 打开桌面的精确 HTTPS 来源                                                |
| `AIAO_GATEWAY_BIND`   | 目标网卡上的私有 IPv4 地址                                               |
| `AIAO_GATEWAY_PORT`   | 目标监听端口，默认 `8443`                                                |
| `AIAO_GATEWAY_CERT`   | PEM 证书链文件路径。叶证书的 IP SAN 包含所选地址，桌面浏览器信任签发机构 |
| `AIAO_GATEWAY_KEY`    | 对应的 PEM 私钥文件路径                                                  |

启动后，在「设置 → 网络」登记终端显示的 HTTPS 地址并授权编码能力。在远程编码窗口选择目标，输入目标终端显示的一次性配对码。输入 `revoke` 可撤销当前连接。需要恢复历史时，按上节配置目标机器的历史目录。

### 远程终端

在目标机器设置 `AIAO_SHELL_DOCKER_SOCKET` 为本机 Docker Unix 套接字的绝对路径，并将 `AIAO_SHELL_IMAGE_ID` 设为已安装的 Linux 镜像完整 `sha256:` ID。镜像需要提供 `/bin/sh`，且不能声明数据卷。只使用远程终端时可以省略模型凭据。需要编码与终端共用网关时同时配置模型凭据。

在「设置 → 网络」登记网关来源并授权终端能力。本机回环来源为 `http://127.0.0.1:<终端显示的网关端口>`，局域网使用目标机器显示的 HTTPS 地址。打开桌面 Terminal 的「远程 Shell…」，选择目标并输入一次性配对码。同一桌面已配对到该网关时，可直接开启相应通道。

终端运行在隔离 Linux 容器的临时 `/work` 中。Docker 禁止外网、宿主挂载和根卷写入，并限制内存和进程数量。显式关闭、撤销或网关进程退出时，独立进程回收本次创建的容器。同一次配对意外断线后，可在 30 秒内用「重连」补收最多 64 KiB、128 帧的输出。网关重启后使用新的配对码开启会话。

运行 `pnpm nx run aiao-desktop:gateway-shell-browser-test` 验证正式构建。提供上述 Docker 变量后，该命令同时检验真实 PTY、尺寸、中断和本机时延，并通过 `docker` CLI 核对旧容器在网关重启时已经回收。`pnpm nx run aiao-desktop:gateway-shell-verify` 可直接检验网关与 Docker。

### 局域网延迟测量

在采样窗口前后各请求八次已授权的 `GET /session`。浏览器记录发出和收到响应的 Unix 毫秒值，从响应头 `Aiao-Gateway-Time` 读取网关时间。用「网关时间减浏览器收到时间」与「网关时间减浏览器发出时间」作为偏差区间，每侧再留 1 ms 取整量，分别取前、后各八次的区间交集。前后区间不相交时，这轮样本需要重采。取前后两个上界中较大的值，修正网关事件到浏览器显示的时延，连续采集 30 次，按第 29 个排序值核对 P95 门槛。保留每次校时与事件时间戳，由同一浏览器采集终点。

当前工作树浏览器用例包含这一流程。[本机样本](../requirements/evidence/2026-12-02/overlay-clock-calibration.json)

### 离线回归

`pnpm nx run aiao-desktop:gateway-browser-test` 对正式桌面构建运行 Chromium 回归，涵盖启动、配对失败后重试、流式问答、用量、取消和撤销。只使用回环模型夹具，不能替代真实模型与异机验收。

在仓库根运行 `pnpm nx run aiao-desktop:gateway-test`。该目标通过固定版本的 SDK 启动其自带的 Claude Code 子进程，不需要安装全局 `claude`。测试使用临时工作目录、独立配置、合成凭据和仅监听回环地址的模型夹具。它检查 SDK 发给模型的请求内容，而不只是对事件映射函数喂假数据。

### 驱动约定

- 工作目录和进程环境由网关操作者选定，不能接受浏览器传入的 `cwd`、环境变量或 SDK 选项。
- `text` 是增量；`complete.text` 是最终快照，不应再次追加。`complete.usage` 是本轮输入与输出 token 数，不是账单。
- 默认无工具。提供提问处理器时，声明 `AskUserQuestion`、`mcp__workspace__create_file` 和 `mcp__workspace__check_script`。每条 `tool_result` 对应一个 `tool_use` ID。提问处理器返回回答映射或 `null`；连接中断、异常、超时都不授权。
- 取消会终止本轮 SDK 进程。启用历史留存后，重启并重新配对可以继续已完成的会话。回复中途网关退出时，回放把已送达的部分文字标为中断；它不代表原模型进程仍在执行。尚未验收所有事件的自动追赶及跨机恢复。

### 检查工作树配对

启动网关前，可将 `AIAO_OVERLAY_WORKTREE` 设为操作者选定的 Git 工作树绝对路径。在桌面的网络设置中登记网关，同时授权编码与工作树回显能力。连接后，在远程编码窗口点击「检查仓库配对」，可查看 GitHub origin、检出分支、当前提交和匹配的本地工作树。切换分支后再次点击即可重新读取。

启用工作树后，配对连接也可以读取该仓库的未提交文件。`overlay_pull` 按 GitHub origin 与分支请求快照，`overlay_ack` 确认已保存的游标，下次 pull 携带已确认游标即可取得变动。`overlay_read` 携带路径、版本、偏移和长度，单次最多 64 KiB。读取时网关重新校验版本，文件已变会返回 `stale_version`。Git 状态读取恰逢提交时，网关丢弃跨版本的采样并重读一次；宿主页遇到 `stale_version` 时，从最后交付的游标重新拉取整批，不发布部分字节。如果下一次读取仍因文件变化而失效，等下次轮询，不把版本变化当成断线。工作树路径始终由操作者配置。当前捕获沿用网关的文件名允许规则，按路径段检查，跳过符号链接与硬链接。

匹配本地工作树后，可在远程编码窗口手动刷新或勾选「实时更新」。窗口显示已入库的变更类型和 Git 哈希，支持预览 512 KiB 以内的文本。远端提交后，等待本地分支核对的行会显示提示。切换分支后重新检查配对。
