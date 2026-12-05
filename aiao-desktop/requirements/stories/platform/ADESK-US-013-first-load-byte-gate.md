---
id: ADESK-US-013
title: 首屏与开机连库字节门禁
status: Done
priority: Medium
epic: ADESK-EPIC-001
created: 2026-12-05
updated: 2026-12-05
tags: [platform, performance, build]
dependsOn: [ADESK-US-008, ADESK-US-132]
capabilities: []
---

# 用户故事：首屏与开机连库字节门禁

**作为** Aiao Desktop 的发布维护者，**我想要**用固定正式构建对比候选的首屏和开机连库字节，**以便**发现把代码移出静态入口后仍拖累开机的体积回退。

## 范围边界

- `initial`：`index.html` 引用的脚本及静态依赖、页面样式。
- `boot`：SQLite 主线程适配器、专用 SQLite worker 及其加载器、两条 SQLite 存储路径的 WASM、开机中文文案目录。不计入备份恢复 worker、PWA 后台暖缓存或普通按需应用。两项口径可重叠，不相加当作下载量。
- 对每项独立计算原始字节与逐文件 gzip level 9 之和。只验正式构建产物，不把字节数当成网络流量或启动耗时；不修改默认 CI，也不自动移动基线。

## 验收标准

| #   | 前置条件                                 | 操作                                    | 预期结果                                                                                      | 状态 |
| --- | ---------------------------------------- | --------------------------------------- | --------------------------------------------------------------------------------------------- | ---- |
| 1   | 有带标识的基线和候选正式构建             | 运行 `aiao-desktop-e2e:compare-initial` | 同口径输出两套构建的 initial、boot 文件清单与摘要，以及四个字节检查；四项均不增长时退出码为 0 | ✅   |
| 2   | 单独复制固定基线，只扩大静态入口样式     | 以复制件为候选执行比较                  | initial 原始与 gzip 字节超限，boot 两项保持通过，命令退出码为 1                               | ✅   |
| 3   | 单独复制固定基线，只扩大开机中文文案目录 | 以复制件为候选执行比较                  | 静态 initial 仍通过，boot 原始与 gzip 字节超限，命令退出码为 1                                | ✅   |
| 4   | 有正式构建及 SQLite worker 夹具          | 检查 boot 文件归因                      | 包含专用 worker、其 VFS 依赖和两种 SQLite WASM；共享依赖只计一次，不计入仅供备份恢复的入口    | ✅   |

## 验收证据

AC#1–3：以 `f1c8f85eb` 留存的正式构建为固定基线，复验当前候选和两个独立负例。[实际退出码、文件摘要、变化量及复现步骤](../../evidence/2026-12-05/first-load-byte-gate.json)。

AC#4：[正式构建、夹具与独立浏览器请求对照](../../evidence/2026-12-05/sqlite-worker-attribution.json)。浏览器抽样用于核对专用 worker 归因，不把两种 WASM 都计入预算解释成一次启动同时请求两份。

## 复验入口

```bash
pnpm nx run aiao-desktop-e2e:compare-initial -- \
  --baseline-dist="$BASELINE_DIST" --baseline-sha="$BASELINE_ID" \
  --current-sha="$CANDIDATE_ID" --output="$REPORT_PATH"
```

先设置基线和报告的绝对路径及两份产物标识。默认比较由该目标依赖构建的本地候选；复验留存产物时显式给 `--dist`，可加 `--excludeTaskDependencies` 避免重建。保留候选报告和固定基线指纹，不用同一可变目录同时代表两版。

- [比较工具](../../../apps/e2e/src/compare-initial.mjs) · [产物归因](../../../apps/e2e/src/harness/chunks.mjs) · [归因回归](../../../apps/e2e/src/harness/chunks.spec.mjs)
- [首屏优化方案 P0-2](../../plans/2026-12-01-first-load-optimization.md) · [验收台账](../../verification-report.md)
