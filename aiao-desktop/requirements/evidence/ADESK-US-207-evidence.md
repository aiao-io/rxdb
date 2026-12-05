# ADESK-US-207 应用商店和既有安装回归

2026-12-05 更新。App Store 改为展示已获取的精选应用与详情，移除了批准目录入口。此前安装的可选应用可从启动台打开和卸载。当前冒烟通过 `approvedCatalog.offlineAndReloadKeepInstallation` 与 `approvedCatalog.uninstallKeepsUserAndRemoteData` 验证既有安装。`appStore` 和 `a11y.appStore` 检查商店详情与键盘操作。原版生命周期验收记录见故事中的验收表。

[需求故事](../stories/application/ADESK-US-207-approved-app-catalog.md#验收证据)
