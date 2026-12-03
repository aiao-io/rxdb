# ADESK-US-215 远程终端验收记录

[用户故事](../stories/application/ADESK-US-215-remote-terminal.md)

2026-12-02 在本机 Docker 的 Linux 环境验证低权限进程。有效 capability 为零，启用了 seccomp 和 `no-new-privileges`。进程只看到回环网卡，可以写入 `/work`，写入只读根卷时收到 `EROFS`。交互 PTY 从 24×80 改为 31×97，经终端输入 Ctrl+C 后，容器进程收到 `SIGINT` 并以 0 退出。网关接线、桌面交互和跨机验收待完成。 [容器配置和 PTY 事件](../evidence/2026-12-02/remote-terminal-local-isolation.json)

2026-12-03，Chromium 使用正式桌面构建，经配对网关连接本机 Docker Linux。Terminal 只显示授权终端能力的目标，配对失败后保留选择，重试后显示目标身份和隔离会话状态。本地标签与远程标签可以并存。独立关闭远程标签会回收 PTY。实际窗口缩放把 PTY 从 23×99 改到 25×107，Ctrl+C 返回 130，低权限进程写入根卷被拒绝。各 30 次采样的按键回显 P95 为 63.15 ms，输出显示 P95 为 47.73 ms。[完整样本与 Docker 验证结果](../evidence/2026-12-03/remote-terminal-local-browser.json)

同一次配对断线后，网关短期保留有限序号缓冲。WebSocket 集成测试覆盖断线输出追赶、超过保留范围时的提示，以及新配对撤销旧会话。正式 Chromium 在本机经 HTTPS 配对到独立网关进程。`SIGKILL` 网关后，Docker 回收旧 PTY，桌面保留已显示的输出，并在原地址启用新配对码。77 项网关测试通过。异机连接和局域网 30 次回显及输出采样仍需实测。[重启与回收记录](../evidence/2026-12-03/remote-terminal-gateway-restart.json)
