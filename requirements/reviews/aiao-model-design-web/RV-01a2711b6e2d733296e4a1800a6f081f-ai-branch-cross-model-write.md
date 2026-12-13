---
id: RV-01a2711b6e2d733296e4a1800a6f081f
title: '未决 AI 分支没有绑定或阻止模型切换，跨模型操作会写入错误分支并一起合并'
project: 'aiao-model-design-web'
status: Open
severity: 'P1'
anchors:
  [
    'aiao-model-design/apps/web/src/app/model-designer/services/agent-conversation.service.ts#AgentConversationService.#ensureBranch',
    'aiao-model-design/apps/web/src/app/model-designer/services/ai-branch.service.ts#AiBranchService.forkAiBranch',
    'aiao-model-design/apps/web/src/app/model-designer/designer.component.ts#DesignerComponent.onModelSelected',
    'aiao-model-design/apps/web/src/app/model-designer/services/ai-operation-guard.service.ts#AiOperationGuardService'
  ]
affected_projects: ['aiao-model-design']
related_findings: []
found_on_branch: 'refs/heads/codex/review-main-2d-20261213'
found_view: commit
found_snapshot: 'f291a9f5978706ad18a54c3488e35c8df93b8057'
found_range: branch
found_base: '04f53175653a98918b585e2093b3fa13c2744880'
created: 2026-12-14
updated: 2026-12-14
pr: https://github.com/aiao-io/rxdb/pull/275
---

# RV-01a2711b6e2d733296e4a1800a6f081f：未决 AI 分支没有绑定或阻止模型切换，跨模型操作会写入错误分支并一起合并

## 问题与影响

AI 首次写入会把整个 RxDB 版本管理器切到一个全局 AI 分支，但服务只在内存里记录一份 `#aiBranch`，没有把分支与 `modelDesignId` 绑定校验，也没有在模型切换时阻止或清理未决分支。用户在模型 A 产生 AI 预览后切到模型 B，再发起一轮 AI 操作时，B 的操作会沿用 A 创建的分支。随后合并该分支会把跨模型的操作一起合入父分支，造成模型数据污染。定为 P1，因为普通的模型切换操作即可触发跨实体数据写入和错误合并。

## 证据与根因

代码快照 `f291a9f5978706ad18a54c3488e35c8df93b8057`。

- `aiao-model-design/apps/web/src/app/model-designer/services/agent-conversation.service.ts:385-395` 的 `#ensureBranch(designId)` 只判断全局 `this.#aiBranch()` 是否存在。已有任意 AI 分支时直接返回，不核对分支记录里的 `modelDesignId`。
- 同文件 `:365-377` 随后调用 `AgentModelStore.write(designId, output.ops)`。写入器通过 RxDB 当前版本分支写入，当前分支由全局 `versionManager` 管理。
- `aiao-model-design/apps/web/src/app/model-designer/services/ai-branch.service.ts:35-42` 的 `forkAiBranch(modelDesignId)` 完全忽略 `modelDesignId`，直接创建并切换全局分支。
- `aiao-model-design/apps/web/src/app/model-designer/designer.component.ts:205-207` 的 `onModelSelected()` 无条件调用 `modelDesign.load(id)`，未决 AI 分支存在时没有拒绝、确认或丢弃流程。
- `aiao-model-design/apps/web/src/app/model-designer/services/ai-operation-guard.service.ts:17-30` 只提供 `canStartAiOperation` 和 `blockingReason`，当前服务与模型切换入口没有调用它来阻断切换或发送。
- `#loadRecords()` 在模型改变时清理会话列表和当前会话，但没有清理 `#aiBranch` 或核对持久化分支记录，分支状态仍然保留。

触发步骤：

1. 在模型 A 打开 AI 会话，让工具输出成功写入，创建 `ai-*` 分支。
2. 不合并、不丢弃，直接从左侧切换到模型 B。
3. 在 B 创建 AI 会话并让工具返回模型操作。
4. `#ensureBranch('B')` 看到已有 `#aiBranch` 后复用 A 的分支，写入器将 B 的操作写入当前 AI 分支。
5. 点击合并时，`mergeAiBranch()` 将这条全局分支合并回父分支，A 与 B 的操作无法再按模型隔离。

## 修复方向

在模型切换和所有 AI 操作入口统一执行未决分支守卫。最小方案是未决分支存在时拒绝切换，要求用户先合并或丢弃。若产品必须允许切换，则持久化并校验 `modelDesignId`，切换前先恢复父分支，并为每个模型维护独立的分支上下文。补充“模型 A 有未决分支时切换到 B”的集成测试，断言切换被拒绝或 B 创建独立分支，且合并不会跨模型。

## 处理记录

### EV-01a2711e74247a2faeb63130e62b3d77：发现

- 时间：2026-12-14T04:32:22+0800
- 操作：review/incremental
- 执行者：ai；unknown/unknown；会话 unknown
- 输入快照：f291a9f5978706ad18a54c3488e35c8df93b8057
- 输出快照：同输入
- 状态：未登记 → Open
- 结论：分支对象由全局 version manager 管理，模型切换入口不受守卫约束，已有分支复用路径不校验 `designId`，可以把 B 的操作带进 A 的 AI 分支并一起合并。
- 验证：静态复核 `agent-conversation.service.ts`、`ai-branch.service.ts`、`designer.component.ts`、`ai-operation-guard.service.ts`、模型操作写入器与对应服务测试；未修改业务代码，未将跨模型场景假设为已覆盖。
- 剩余事项：补模型切换守卫或实现按模型隔离的分支生命周期，并新增跨模型回归测试。
