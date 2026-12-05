# ADESK-US-210 远程目标登记、能力声明与连接会话验收记录

[用户故事](../stories/application/ADESK-US-210-remote-app-simulation-and-scheduling.md)

已验证授权登记、同名目标身份区分、重复地址拒绝、刷新后保留，以及列表的未连接状态。已登记的回环目标通过配对拒绝、连接、断开、重连、会话与目标身份关联验证。实际远程目标继续验收。[回环连接验收](../evidence/2026-12-02/remote-target-session.txt)。[正式桌面登记记录](../evidence/2026-12-02/remote-target-registration.txt)

网关支持在操作者指定的私有 IPv4 接口使用 TLS。回环测试验证了证书目标、来源、HTTPS 配对、WSS 授权与撤销。跨机验收仍待真实授权设备。[加密入口记录](../evidence/2026-12-02/gateway-tls.txt)

macOS Chromium 经 Docker 私网和 TLS 连接 Linux 网关，验证了拒绝未授权登记和无效配对码、会话目标身份、撤销后旧凭据失效，以及远程编码窗口重新配对。真实双设备验收待执行。[跨系统样本](../evidence/2026-12-02/gateway-container-network.json)
