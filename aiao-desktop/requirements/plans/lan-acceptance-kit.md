# 局域网验收套件（ADESK-US-210 / 213 / 214 / 215 跨机档）

本套件用于在两台真实设备上完成远程目标的局域网验收。A 机跑 Aiao Desktop（本仓库检出的构建），B 机是已授权的远程目标（跑网关）。所有延迟口径按各故事 AC 的「连续采样 30 次取 P95」执行，起算点与终点的定义以故事原文为准。

## 前置

- A、B 两机同一局域网，互通（`ping` 可达），B 机 IP 记为 `LAN_IP`。
- 两机都装 Node 26+ 与 git；B 机另装 Docker（US-215 终端验收需要，见 [网关配置](../../gateway/README.md#远程终端)）。
- A 机检出本仓库并完成 `pnpm install`；B 机只需仓库里的 `aiao-desktop/gateway/`（连同 `test-support/` 与 `package.json` 依赖即可）。

## 第 1 步：B 机启动网关

```bash
# B 机，工作树根目录
mkdir -p /tmp/adesk-remote && git -C /tmp/adesk-remote init -b main
git -C /tmp/adesk-remote remote add origin git@github.com:Example/Notebook.git
echo original > /tmp/adesk-remote/edit.txt && git -C /tmp/adesk-remote add -A
git -C /tmp/adesk-remote -c user.name=Fixture -c user.email=test@example.invalid -c commit.gpgsign=false commit -m base
# 生成含 subjectAltName=IP:<LAN_IP> 的自签证书（SAN 必须是 B 机局域网 IP；网关强制私网地址）
openssl req -x509 -newkey rsa:2048 -nodes -keyout /tmp/adesk-key.pem -out /tmp/adesk-cert.pem \
  -days 1 -subj /CN=lan-gateway -addext subjectAltName=IP:<LAN_IP>
# 以 TLS 启动插桩网关（混合内容要求跨机宿主页必须 https；监听地址/端口/证书一律经环境变量；
# AIAO_DESKTOP_ORIGIN 填 A 机桌面的实际来源：生产桌面填 https://desktop.aiao.io，本机回环冒烟同样填它
# （A 侧脚本用路由拦截把本地构建顶替成该生产来源；工作台握手只信任该来源的宿主，TLS 网关也只收 https 桌面来源）；
# lan-instrument 是 operator-cli 的超集，自带时间戳端点与编辑驱动，步骤 4/5 共用）
AIAO_DESKTOP_ORIGIN=https://desktop.aiao.io AIAO_GATEWAY_BIND=<LAN_IP> AIAO_GATEWAY_PORT=4499 \
AIAO_GATEWAY_CERT=/tmp/adesk-cert.pem AIAO_GATEWAY_KEY=/tmp/adesk-key.pem \
AIAO_OVERLAY_WORKTREE=/tmp/adesk-remote LAN_TS_PORT=4601 \
[ANTHROPIC_API_KEY=<B 机真实 key>] [AIAO_SHELL_DOCKER_SOCKET=...] \
node aiao-desktop/gateway/browser/lan-instrument.mjs
```

记录输出里的配对码（43 字符），记为 `PAIR_CODE`。B 机防火墙需放行 4499 端口（监听地址是 B 机局域网 IP；只信任局域网时按网关 README 配置第二道闸目录白名单）。US-215 终端验收时另加 `AIAO_SHELL_DOCKER_SOCKET`（或 `AIAO_SHELL_IMAGE_ID`），B 机装 Docker。

## 第 2 步：A 机登记目标并配对

1. 打开桌面构建（或 `pnpm nx serve aiao-desktop-web`），进入 Settings → 网络 → Remote targets。
2. 名称任意、系统环境选 B 机系统、网关地址填 `https://LAN_IP:4499`，勾选 Coding / overlay（与终端，如测 US-215）。
3. 授权声明勾选后 Register target，行内填入 `PAIR_CODE` → Connect，行显示 Connected。

## 第 3 步：US-210 AC#3 / AC#4（连接、断开、重连、未授权）

| 操作                     | 预期                                                         |
| ------------------------ | ------------------------------------------------------------ |
| B 机停掉网关进程         | 目标行显示不可达，状态不是 Connected；正在进行的会话明确失败 |
| 重新启动网关             | 目标行显示未连接，手动 Connect 后可恢复；同一配对码换新会话  |
| 换一个错误配对码 Connect | 配对被拒绝，行不进入 Connected                               |
| 打开会话后查看目标关联   | 会话标出登记目标的名字与地址                                 |

## 第 4 步：延迟采样（US-213 AC#14/16、US-215 AC#7、US-214 AC#12 局域网档）

延迟口径的起算点都在 B 机（网关进程内的时间戳），第 1 步的 lan-instrument.mjs 已带时间戳 SSE 端点与编辑驱动，沿用即可。跑 text 段时 B 机网关需要可用的模型后端：要么第 1 步给了真实 `ANTHROPIC_API_KEY`，要么重启 B 机并加上 `ANTHROPIC_BASE_URL=http://<A 机 IP>:4599`（A 机脚本会自起固定端口的模型替身）。

在 A 机执行（网关地址、配对码与时间戳端点换成上两步的实值）：

```bash
cd aiao-desktop
LAN_GATEWAY_URL=https://LAN_IP:4499 LAN_TS_URL=http://LAN_IP:4601 LAN_PAIR_CODE=<PAIR_CODE> \
LAN_CERT=/tmp/adesk-cert.pem \
  node gateway/browser/lan-latency.mjs
```

脚本分四段采样，全部满足才算通过：

| 段         | 覆盖         | 口径                                                                       | 阈值        |
| ---------- | ------------ | -------------------------------------------------------------------------- | ----------- |
| text       | US-213 AC#14 | 网关收到 SDK 增量（B 机通道时间戳，经 `/session` 校时折算）→ A 机 DOM 更新 | P95 ≤ 300ms |
| permission | US-213 AC#16 | 网关 `canUseTool` 触发 → 确认卡可见                                        | P95 ≤ 300ms |
| terminal   | US-215 AC#7  | 网关收到按键/命令输出 → 界面显示                                           | P95 ≤ 300ms |
| overlay    | US-214 AC#12 | 远程端捕获（B 机心跳轮询）→ A 机 RxDB 行可见                               | P95 ≤ 1s    |

脚本会打印每段的 P95 与原始样本；把输出整段贴回 [ADESK-US-2xx-evidence.md](./) 对应位置。网络中断样本（脚本中标记 `net`）单列，不计入 P95。

2026-12-04 本机冒烟：overlay 段按生产拓扑（桌面顶替 desktop.aiao.io、TLS 网关回环、SPKI 钉扎）跑通，30 次样本 P95 74.48 ms（阈值 1 s）。期间修掉两个脚本缺陷：`--skip` 只认等号形式导致跳过失效（现同时支持空格形式）；时间戳 SSE 订阅流从不关闭导致脚本无论成败都不退出（现于 finally 销毁流）。text/permission/terminal 三段的模型替身与 Docker PTY 依赖留待异机实测。

## 第 5 步：US-214 AC#9 / AC#10 跨机回显

跨机回显要求工作台（https 公共页）嵌入网关宿主页，浏览器有两道拦截（均已实测复现）：

1. **本地网络访问（LNA）**：Chrome 阻止公共站点访问本地/局域网地址，无头或拒绝授权时报 `ERR_BLOCKED_BY_LOCAL_NETWORK_ACCESS_CHECKS`。真实用户会看到一次性授权提示（「允许 vscode.aiao.io 访问本地网络设备」），点允许即放行；自动化等价于 Playwright 的 `context.grantPermissions(['local-network-access'], { origin: 'https://vscode.aiao.io' })`。
2. **混合内容 + COEP**：https 页面不能嵌非回环的 http iframe（混合内容，`ERR_BLOCKED_BY_RESPONSE`），且工作台带 `COEP: require-corp`，宿主页响应必须同时带 `Cross-Origin-Resource-Policy: cross-origin` 与 `Cross-Origin-Embedder-Policy: credentialless`（网关已内置这两个头）。

因此跨机验收时网关必须走 TLS（第 1 步已在 B 机生成含 `subjectAltName=IP:<LAN_IP>` 的证书并以 TLS 启动），A 机对网关证书做一次性钉扎：

1. 把 B 机的 `/tmp/adesk-cert.pem` 复制到 A 机（路径记为 `LAN_CERT`）。
2. A 机执行 `LAN_GATEWAY_URL=https://LAN_IP:4499 LAN_TS_URL=http://LAN_IP:4601 LAN_PAIR_CODE=<PAIR_CODE> LAN_CERT=<路径> node gateway/browser/overlay-host/lan-echo.mjs`（该脚本从证书计算 SPKI 指纹，以 `--ignore-certificate-errors-spki-list` 钉住 B 机证书并关闭 LNA 检查——自动化等价于用户的一次性 LNA 授权，不作全局信任）。工作台默认是真实 https://vscode.aiao.io（需要 A 机可上网，且线上已发布 US-214/US-413 的回显代码）；线上还没发布时加 `LAN_VSCODE_DIST=apps/aiao-vscode/dist/browser` 用本地构建顶替。
3. 判定：远程 `edit.txt` 的未提交改动出现在 Aiao Code 文件树与编辑器；超 512KiB 的文件不静默截断，在桌面行与工作台问题面板提示原因。

**生产待办**：正式版桌面（https 或 Tauri 自定义协议）访问局域网网关的宿主页受 LNA 授权与混合内容双重限制：需要网关 TLS + 桌面侧证书钉扎（或桌面代理转发）+ 用户一次性 LNA 授权。Tauri WebView 对 LNA 授权的默认行为需在实机确认。本套件只验收可行性，上线方案另立需求拍板。

## 第 6 步：证据回填

把每步的输出（终端截图 + 脚本输出）放到 `aiao-desktop/requirements/evidence/<date>/`，在对应故事的验收标准行把 ⚠️ 改 ✅，并在 [verification-report.md](../verification-report.md) 记录设备信息（系统、架构、IP 段、版本 SHA）。
