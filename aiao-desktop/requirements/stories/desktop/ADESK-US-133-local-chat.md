---
id: ADESK-US-133
title: 本地模型聊天
status: Done
priority: Medium
epic: ADESK-EPIC-002
created: 2026-12-05
updated: 2026-12-05
tags: [builtin, local-first, webgpu]
dependsOn: [ADESK-US-206]
capabilities: []
---

# 本地模型聊天

用户可以在 Aiao Desktop 内选择轻量文本模型，在此设备上进行多轮聊天。

## 范围边界

桌面 Chrome 通过 WebGPU `shader-f16` 在专用 Worker 中推理。发送第一条有效消息时加载选中的模型，就绪后自动生成这条消息的回复。缺失的权重、分词器和编译程序从模型源取回，缓存由浏览器按站点管理。请求地址携带模型文件名，消息与回答保存在当前窗口的内存中。每次生成使用当前对话近期的消息。左侧可新建、切换对话，各对话保留自己的记录和草稿。

三个轻量模型仍按下载量显示，默认选择 SmolLM2 135M。Qwen3 0.6B 提供可选的思考模式。按十进制 MB 统计 WebLLM 取回的权重分片、分词器、模型配置、分片清单和模型专用 WebAssembly 文件。已缓存的文件可以复用。

| 模型         | 预置 ID                             | 首次下载量 |
| ------------ | ----------------------------------- | ---------- |
| LFM2.5 350M  | `LFM2.5-350M-q4f16_1-MLC`           | 210.4 MB   |
| SmolLM2 360M | `SmolLM2-360M-Instruct-q4f16_1-MLC` | 212.5 MB   |
| SmolLM2 135M | `SmolLM2-135M-Instruct-q0f16-MLC`   | 277.5 MB   |
| Qwen3 0.6B   | `Qwen3-0.6B-q4f16_1-MLC`            | 353.5 MB   |

侧栏上方使用 Finder 风格的模型下拉菜单，标记当前模型并列出各模型的首次下载量。底部齿轮打开该模型的配置窗口，首次点击时才加载配置窗口的界面资源。温度、Top-p、输出 Token 上限与思考开关按模型保存在当前窗口中，发送时生效。Qwen3 的思考内容与正式回复分开显示，后续上下文使用正式回复。

## 验收标准

| #   | 前置条件                           | 操作                                 | 预期结果                                                                                      | 状态 |
| --- | ---------------------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------- | ---- |
| 1   | 正式构建                           | 从启动台打开「本地聊天」             | 默认选择 SmolLM2 135M，发送第一条有效消息前不创建 Worker 或下载模型。模型就绪后自动回复该消息 | ✅   |
| 2   | Chrome 支持 WebGPU 与 `shader-f16` | 切换模型并发送消息                   | 每款模型在本机生成可见回复，桌面已打开时可复用缓存中的模型                                    | ✅   |
| 3   | 冒烟替身返回流式回答或加载错误     | 多轮提问、停止、切换、重试和新建     | 保留已有片段和各对话历史，下载失败后重试原消息                                                | ✅   |
| 4   | 正式构建，外网拦截                 | 用键盘切换模型、打开配置、发送和停止 | 控件有可访问名称，键盘可完成操作，窗口通过 axe 检查                                           | ✅   |
| 5   | 正式构建，外网拦截                 | 打开模型配置窗口并修改参数后发送     | 温度、Top-p、输出上限和 Qwen3 思考开关进入生成请求                                            | ✅   |

验收入口为 `aiao-desktop-e2e:e2e --group=local-chat` 和同一目标的 `a11y` 检查组。实际 GPU 与模型源需要用桌面 Chrome 验证，详见[验收台账](../../verification-report.md)。

真机复验使用已构建的产物和本机桌面 Chrome。显式传入本次产物的入口摘要（SHA-256）与报告路径：

```bash
pnpm nx run aiao-desktop-e2e:verify-local-chat-webgpu --excludeTaskDependencies -- \
  --expected-index-sha256="$ENTRY_SHA256" --output="/tmp/aiao-local-chat-webgpu.json"
```

不进 CI；全跑需从公开模型源下载约 1 GB。`--control-only` 只验证打开时不加载、无缓存且浏览器拦截外网时明确失败。全跑逐个记录四个模型是否在实际 GPU 生成、Qwen3 思考模式，以及禁止外网后由新的生产 Worker 从缓存生成。单个模型失败不跳过其他模型；依赖失败时相关思考或缓存步骤标为未运行，整轮仍失败。此处断网是浏览器范围，不是整机断网。

## 实现入口

- [内置应用](../../../apps/web/src/app/apps/local-chat/local-chat.ts)
- [模型与推理 Worker](../../../apps/web/src/app/apps/local-chat/local-chat.worker.ts)
- [正式构建冒烟](../../../apps/e2e/src/groups/local-chat.mjs)
- [外网内容清单](../../../apps/web/src/app/shared/external-content.ts)
