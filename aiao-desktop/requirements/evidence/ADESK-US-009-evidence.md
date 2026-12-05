# ADESK-US-009 PWA 安装与离线复验

2026-12-05：新鲜普通标签页未下载计算器；注入安装信号后，产品仅以 fetch 暖缓存。关闭网络后，首次脚本加载由 Worker 提供，结果为 3。新增两份反证产物：去掉安装信号监听导致桌面缓存缺失，把 desktop 改为默认预取则破坏普通页边界。没有操作系统安装或生产发布。[本机复验](../evidence/2026-12-05/pwa-install-cache.json)

同日对 AC#1 和 AC#3 补了真实浏览器安装登记与独立窗口证据：隔离 Chromium 配置实际安装并打开独立窗口；停止本地源站并重启浏览器后，已安装窗口通过正常登录页打开，离线首次计算与数据重开通过。此路径没有注入 `appinstalled`，没有创建 macOS 应用快捷方式。[独立窗口实测](../evidence/2026-12-05/pwa-standalone-reopen.json)

[需求故事](../stories/platform/ADESK-US-009-pwa.md)
