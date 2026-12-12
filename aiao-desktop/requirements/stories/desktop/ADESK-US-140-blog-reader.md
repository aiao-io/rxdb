---
id: ADESK-US-140
title: 博客离线选刊（已下线）
status: Done
priority: Medium
epic: ADESK-EPIC-002
created: 2026-12-05
updated: 2026-12-05
tags: [builtin, reading, offline]
dependsOn: [ADESK-US-206]
capabilities: []
---

# 博客离线选刊（已下线）

桌面已移除「博客」。`applications.blogUnlisted` 检查启动台、聚焦搜索和 Finder 的 Applications。[冒烟检查](../../../apps/e2e/src/groups/applications.mjs)

交付时，用户可从启动台或 Applications 打开「博客」，在同一个窗口浏览 NASA 的公开文章摘要和图片，也可以访问 NASA 原文。

## 范围边界

NASA Earth Observatory 与 Artemis II 任务日志提供内容。中英文摘要根据原文撰写，文章日期使用原站的发布日期。图片转为 WebP 后与应用一起发布，阅读选刊时使用同源资源。阅读原文时才访问 NASA。选刊跟随桌面发布更新。

界面参考本机 macOS Sequoia 15.7.9 的 AppKit 统一工具栏和来源列表。工具栏采用 52 px 高度，侧栏行高以 24 px 为基准。来源、文章列表和阅读区各自滚动，窄窗口用工具栏里的选择框切换来源。

## 验收标准

以下为下线前的验收记录。

| #   | 前置条件           | 操作                                   | 预期结果                                                                       | 状态 |
| --- | ------------------ | -------------------------------------- | ------------------------------------------------------------------------------ | ---- |
| 1   | 正式构建，外网拦截 | 从启动台打开「博客」并切换文章         | 首次打开选中最新文章，每篇可以查看日期、摘要、正文摘要、图片和署名             | ✅   |
| 2   | 博客窗口已打开     | 切换来源，搜索关键词，清除无结果的搜索 | 搜索和来源同时生效，阅读区跟随可见文章更新，「阅读原文」链接到 NASA 的对应文章 | ✅   |
| 3   | 博客窗口已打开     | 收起侧栏并缩窄窗口                     | 仍可用工具栏选择来源，文章列表和阅读区保持可用                                 | ✅   |
| 4   | 正式构建           | 用键盘搜索、选择一篇文章并聚焦原文链接 | 窗口、列表和输入控件有可访问名称，流程可以只用键盘完成，窗口通过 axe 检查      | ✅   |

## 内容与图片来源

图片沿用 NASA 原页署名。媒体使用规则见 [NASA Images and Media](https://www.nasa.gov/nasa-brand-center/images-and-media/)。

| 文章资源          | 发布原文                                                                                                                                                                                   | 图片署名                                               |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ |
| `aurora.webp`     | [Purple Haze Aurora](https://science.nasa.gov/earth/earth-observatory/purple-haze-aurora/)                                                                                                 | NASA / ISS Crew Earth Observations Facility            |
| `patagonia.webp`  | [Fiery Fall Color in Southern Chile](https://science.nasa.gov/earth/earth-observatory/fiery-fall-color-in-southern-chile/)                                                                 | NASA Earth Observatory / Lauren Dauphin · USGS Landsat |
| `splashdown.webp` | [Artemis II Flight Day 10](https://www.nasa.gov/blogs/missions/2026/04/10/artemis-ii-flight-day-10-re-entry-live-updates/)                                                                 | NASA / Bill Ingalls                                    |
| `earthset.webp`   | [Artemis II Flight Day 7](https://www.nasa.gov/blogs/missions/2026/04/07/artemis-ii-flight-day-7-crew-makes-long%E2%80%91distance-call-begins-return/)                                     | NASA / Artemis II                                      |
| `earth.webp`      | [Artemis II Flight Day 3](https://www.nasa.gov/blogs/missions/2026/04/03/artemis-ii-flight-day-3-crew-prepares-for-first-correction-burn-readies-to-receive-lunar-observation-assignment/) | NASA / Reid Wiseman                                    |
| `bloom.webp`      | [Bloom Time in the Barents Sea](https://science.nasa.gov/earth/earth-observatory/bloom-time-in-the-barents-sea-154651/)                                                                    | NASA Earth Observatory / Wanmei Liang · MODIS          |

原版运行记录见[验收台账](../../verification-report.md#2026-12-05-us-140-博客离线选刊)。
