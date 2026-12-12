# ADESK-US-013 首屏字节门禁复验

AC#1–3：以 `f1c8f85eb` 留存的正式构建为固定基线，复验当前候选和两个独立负例。[实际退出码、文件摘要、变化量及复现步骤](../evidence/2026-12-05/first-load-byte-gate.json)。

AC#4：[正式构建、夹具与独立浏览器请求对照](../evidence/2026-12-05/sqlite-worker-attribution.json)。浏览器抽样用于核对专用 worker 归因，不把两种 WASM 都计入预算解释成一次启动同时请求两份。

[需求故事](../stories/platform/ADESK-US-013-first-load-byte-gate.md)
