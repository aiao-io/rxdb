# ADESK-US-215 远程终端验收记录

[用户故事](../stories/application/ADESK-US-215-remote-terminal.md)

2026-12-02 在本机 Docker 的 Linux 环境验证低权限进程。有效 capability 为零，启用了 seccomp 和 `no-new-privileges`。进程只看到回环网卡，可以写入 `/work`，写入只读根卷时收到 `EROFS`。交互 PTY 从 24×80 改为 31×97，经终端输入 Ctrl+C 后，容器进程收到 `SIGINT` 并以 0 退出。网关接线、桌面交互和跨机验收待完成。 [容器配置和 PTY 事件](../evidence/2026-12-02/remote-terminal-local-isolation.json)

2026-12-03，Chromium 使用正式桌面构建，经配对网关连接本机 Docker Linux。Terminal 只显示授权终端能力的目标，配对失败后保留选择，重试后显示目标身份和隔离会话状态。本地标签与远程标签可以并存。独立关闭远程标签会回收 PTY。实际窗口缩放把 PTY 从 23×99 改到 25×107，Ctrl+C 返回 130，低权限进程写入根卷被拒绝。各 30 次采样的按键回显 P95 为 63.15 ms，输出显示 P95 为 47.73 ms。[完整样本与 Docker 验证结果](../evidence/2026-12-03/remote-terminal-local-browser.json)

同一次配对断线后，网关短期保留有限序号缓冲。WebSocket 集成测试覆盖断线输出追赶、超过保留范围时的提示，以及新配对撤销旧会话。正式 Chromium 在本机经 HTTPS 配对到独立网关进程。`SIGKILL` 网关后，Docker 回收旧 PTY，桌面保留已显示的输出，并在原地址启用新配对码。77 项网关测试通过。异机连接和局域网 30 次回显及输出采样仍需实测。[重启与回收记录](../evidence/2026-12-03/remote-terminal-gateway-restart.json)

2026-12-05 将 LAN 终端探针改为 xterm `Terminal.onRender`，等待远程 shell 就绪并分别配对 30 个按键与 30 行命令输出。真实 Docker PTY 同机回环 P95 为 34.33／21.02 ms，通过 300 ms 门槛。故意将输出起算点提前 400 ms 的对照中，输出 P95 为 419.88 ms，命令退出 1。AC#7 仍需异机局域网实测。[原始样本与校时](../evidence/2026-12-05/lan-latency-loopback-onrender.json)

2026-12-05 聚合失败后对齐浏览器发出的 WebSocket 帧与实际 PTY 回显：命令发送完整，Alpine BusyBox 1.37.0 在标准光标位置应答与 Ctrl+方向键共用前缀时误丢首段。对照用等价坐标 `CSI 01;5R` 保住首条命令；只对远程终端这一个坐标接管应答。旧包浏览器断言失败、真实 xterm 与会话单测已通过。新版 `main-PXDCIVA2.js` 对实际本机 Docker PTY 连续三轮复验，每轮三个测试均过；重启后旧容器被回收、新配对可输入。每轮各 30 次样本，按键／输出到 xterm 渲染的 P95 分别为 33.93/16.65；33.84/17.83；33.17/16.84 ms。按键从浏览器 keydown 算起，输出从网关接收原始字节算起（包含浏览器接收前的本机传输）。不替代异机验收。[定位与红绿证据](../evidence/2026-12-05/terminal-cursor-and-dock-focus-regression.json)

2026-12-06 用当前入口 `main-6JRYQMC3.js` 复验，包含真实 Docker 的浏览器终端测试 3/3、无跳过；30 次按键／输出样本的渲染 P95 为 47.81/33.98 ms，旧容器回收且原地址可重新配对。不是异机结果。[当前候选回执](../evidence/2026-12-06/current-web-candidate-targeted-verification.json)。
