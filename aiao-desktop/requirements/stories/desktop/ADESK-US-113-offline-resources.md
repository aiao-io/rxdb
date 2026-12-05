---
id: ADESK-US-113
title: 本地壁纸与天气地图的真实网络状态
status: Done
priority: High
epic: ADESK-EPIC-002
created: 2026-11-17
updated: 2026-12-01
tags: [desktop, offline, weather, maps]
dependsOn: [ADESK-US-009, ADESK-US-007]
capabilities: []
---

# 用户故事：本地壁纸与天气地图的真实网络状态

## 作为/我想要/以便

作为桌面用户，我想在离线时切换自带壁纸，并明确知道天气和地图何时不可用，以便不把模拟数字当作真实预报，并在服务恢复时重试。

## 范围边界

### In Scope

- 保留现有六张壁纸与选择，完整图和缩略图随构建分发并预缓存；记录来源、大小和摘要。（2026-12-01 起按 D-24 改为 lazy 按需缓存，见文末修订记录。）
- 天气无数据时不显示温度或预报；校验响应、限制等待时间、共享请求，失败可重试。
- 保留本会话里成功取得的旧读数并显示时间与陈旧状态；城市切换丢弃旧请求。
- 天气应用与小组件使用同一份状态。天气应用提供手动刷新和重试，桌面小组件仅显示状态。地图瓦片和搜索显示真实失败、提供重试。
- 正式产物的受控响应、实际 Service Worker 断网和键盘/axe 自动验收。

### Out of Scope

- 离线世界地图、离线取得新天气、跨会话保存天气、真实天气准确性背书。
- 第三方远程应用与外部账号的完整离线能力，物理输入或读屏的人工验收。

## 验收标准

| #   | 前置条件             | 操作                             | 预期结果                                                       | 状态 |
| --- | -------------------- | -------------------------------- | -------------------------------------------------------------- | ---- |
| 1   | 正式桌面缓存完成     | 断网后首次切换六张壁纸并打开设置 | 完整图和缩略图均可显示，六个选项不变，没有 Unsplash 运行时请求 | ✅   |
| 2   | 从未取得天气         | 网络失败、HTTP 错误或响应非法    | 应用与小组件显示无数据及错误，不显示固定温度或预报             | ✅   |
| 3   | 天气服务恢复         | 在天气应用内重试或刷新           | 共享一次请求，等待有状态；成功显示响应读数、来源时间和取得时间 | ✅   |
| 4   | 已取得同城市真实响应 | 刷新失败后再重试                 | 保留旧读数并标陈旧；再次成功后更新读数与时间、清除错误         | ✅   |
| 5   | 天气请求未完成       | 切换主城市、超时或销毁桌面       | 旧响应不能覆盖新城市，超时有错误，取消请求与清理计时器         | ✅   |
| 6   | 地图瓦片或搜索失败   | 查看提示并重试                   | 不把所有失败称为离线，不将非法响应当空结果；成功后清除错误     | ✅   |
| 7   | 键盘用户             | 使用天气和地图重试入口           | 可达、有名称、状态可感知，axe 自动检查通过                     | ✅   |

## 验收证据

2026-11-17 源码与本地正式构建自动验收完成，未发布。[完整证据索引](../../evidence/2026-11-17/README.md)保留红阶段与中间失败。

| AC            | 自动证据                                                                                                                                                                                                                                       |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1             | [PWA 报告](../../evidence/2026-11-17/offline-before-cold-map.json)的 `pwa` 全部通过：实际 Service Worker 缓存、断网首次切换六张完整图、六张缩略图解码、无运行时 Unsplash 请求。该报告的 offline-resources 当时重开地图检查失败，不计整轮通过。 |
| 2、3、4、6、7 | [离线资源最终报告](../../evidence/2026-11-17/offline-resources-green.json)：8 项全部通过，无页面错误；受控天气/地图响应、重试键盘可达、axe 和天气应用按钮实际对比度检查。`offline-resources` 同时验证桌面小组件在失败、加载和恢复后均无按钮。  |
| 5             | [定向单测](../../evidence/2026-11-17/offline-resources-unit-green.txt)：天气 27、地图搜索 13、壁纸 14、外网清单 10 条；覆盖城市变化、超时、迟到响应、销毁与坏数据。                                                                            |
| 全部          | [最终门禁](../../evidence/2026-11-17/offline-gates-green.txt)：1519 条单测与原覆盖率门槛、lint/typecheck 通过；[关联回归](../../evidence/2026-11-17/offline-before-cold-map.json)中的 a11y、lazy-loading、pwa 全部通过。                       |

[天气旧读数截图](../../evidence/2026-11-17/weather-stale-ui.png)与[断网壁纸截图](../../evidence/2026-11-17/wallpapers-offline-ui.png)已目视检查。天气与地图响应是测试夹具，不代表真实天气准确性或外网实况验收；物理键盘和读屏保持独立边界。

## 修订记录

- **2026-12-01（首屏优化 P0-1，用户拍板：离线不是关键功能、不主动预加载）**：壁纸组按 [D-24](../../decisions.md#d-24本地壁纸与外网响应的真实状态) 从预缓存改为 lazy 按需缓存，`ngsw-config.json` 的 wallpapers 组 installMode/updateMode 为 lazy；壁纸文件同时转为 WebP。AC1 的离线承诺随之降级：**在线用过（含在设置里切换过）的壁纸离线可用（cache-first），「新装后立即离线」只能显示当前壁纸**，其余壁纸到设置面板时才下载。pwa 冒烟断言同步改为：在线走一遍六张壁纸切换（验证 WebP 渲染与运行时缓存），离线只验证当前壁纸仍显示（`pwa.wallpapersLazy` / `pwa.wallpapersOffline`）。安装暖缓存按 [D-21](../../decisions.md#d-21pwa-安装与缓存边界) 补存 Worker 接管前已成功请求的壁纸；普通标签页不变，仍不预取整组。

- **2026-12-05 更新地图演示。** 地点栏集中展示演示地标、个人收藏和最近地点，键盘可收起地点栏或选中地标。地标、收藏和最近地点参与本地搜索，提交且无本地命中时调用在线搜索。地图拖动与缩放保留选中地点，比例尺按视口更新；路线和 3D 分别在新标签页打开 OpenStreetMap 和 F4 Map，并传入选中坐标。
- 冒烟项 `localPlaces`、`viewportAndLinks`、`placePersistence` 和 `keyboardAndAxe` 覆盖本地搜索、重载后恢复、移除收藏、清除历史、缩放与回到所选地点、外部链接参数及键盘路径。[maps-workflow 检查组](../../../apps/e2e/src/groups/maps-workflow.mjs)

- **2026-12-05 修复瓦片跨源加载。** 瓦片以匿名 CORS 请求加载。`maps-workflow` 在启用跨源隔离的正式构建上使用 CARTO 同款 `Access-Control-Allow-Origin: *` 响应头，验证瓦片成功显示且重试后提示消失。

- **2026-12-05 地图接入 CARTO Basemaps key。** 地图窗口提供申请链接和当前标签页的 key 设置。`maps-workflow` 检查键盘配置、收到 `200` 鉴权提示图时显示错误、替换后成功加载、刷新保留及移除。`offline-resources` 验证网络失败后重试。

- **2026-12-06 地图默认直接使用应用的 CARTO Basemaps key。** `maps-workflow` 检查打开地图即发送带默认 key 的瓦片请求、鉴权提示图处理、自定义 key 刷新保留及恢复默认 key。

- **2026-12-06 提高地图放大上限。** `maps-workflow` 的 `viewportAndLinks` 验证金门大桥放大到第 20 级时显示 10 米比例尺，使用 CARTO 提供的第 18 级瓦片放大绘制。

- **2026-12-06 精简地图操作。** Maps 使用内置 CARTO key，移除 key 配置、申请入口以及跳转到外部网站的 Directions 和 3D。`maps-workflow` 验证这三个入口已移除，并覆盖旧会话 key、瓦片失败和重试。

## 实现文件

- `aiao-desktop/apps/web/src/app/services/weather-store.ts`
- `aiao-desktop/apps/web/src/app/services/wallpaper.ts`
- `aiao-desktop/apps/web/src/app/apps/weather/`
- `aiao-desktop/apps/web/src/app/apps/maps/`
- `aiao-desktop/apps/web/src/app/components/widgets/`
- `aiao-desktop/apps/web/ngsw-config.json`
- `aiao-desktop/apps/e2e/src/groups/`
