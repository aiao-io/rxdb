---
id: RV-01a27116803f7977bc96eec5e89957b5
title: 'AI 工具写入失败后仍被记为已应用，刷新或重试会永久丢掉模型变更'
project: 'aiao-model-design-web'
status: Open
severity: 'P1'
anchors:
  [
    'aiao-model-design/apps/web/src/app/model-designer/services/agent-conversation.service.ts#AgentConversationService.#apply',
    'aiao-model-design/apps/web/src/app/model-designer/services/agent-conversation.service.ts#AgentConversationService.#enqueue'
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

# RV-01a27116803f7977bc96eec5e89957b5：AI 工具写入失败后仍被记为已应用，刷新或重试会永久丢掉模型变更

## 问题与影响

AI 工具输出包含模型操作时，如果写入当前 AI 分支失败，服务会显示错误，但随后仍把该 `toolCallId` 加进 `appliedToolCallIds` 并持久化。会话重新打开时，`unappliedToolOutputs()` 会依据这个集合跳过同一输出，用户无法靠刷新或重新打开恢复这次模型变更；若之后合并分支，用户还可能得到一个缺失部分 AI 操作的预览。常见的数据库冲突、对象被删除或暂时写入失败都会触发。定为 P1，因为这是离线/持久会话路径上的静默丢写入。

## 证据与根因

代码快照 `f291a9f5978706ad18a54c3488e35c8df93b8057`。

- `aiao-model-design/apps/web/src/app/model-designer/services/agent-conversation.service.ts:365-377` 的 `AgentConversationService.#apply()` 先调用 `this.#store.write(designId, output.ops).catch(...)`，catch 只设置错误，不重新抛出或停止循环。
- 紧接着 `:373` 无条件执行 `applied.add(output.toolCallId)`，`:375-376` 无条件把集合写入会话记录。
- `aiao-model-design/apps/web/src/app/model-designer/services/agent-messages.ts:93-103` 的 `unappliedToolOutputs()` 会过滤掉 `applied` 集合中的工具调用，因此重新打开或恢复流时不会再次提交该输出。
- 现有测试 `aiao-model-design/apps/web/src/app/model-designer/__tests__/services/agent-conversation.service.spec.ts:503-514` 反而固定了“写入失败时不反复重试且仍记录 `c1`”的行为，没有断言失败后必须保留待应用状态。

触发步骤：

1. 智能体返回带 `ops` 的工具输出。
2. `AgentModelStore.write()` 因为目标实体不存在、版本冲突或本地存储暂不可用而 reject。
3. `#apply()` 设置错误，但仍持久化 `appliedToolCallIds: ['<toolCallId>']`。
4. 页面刷新、重新打开会话或恢复流时，去重逻辑跳过该输出，模型变更永久缺失。

## 修复方向

只有 `write()` 成功后才把 `toolCallId` 加入 `appliedToolCallIds`。写入失败时保留输出为待应用状态，并让重试或恢复路径重新执行，或者显式记录可重试失败状态。相应调整现有测试，覆盖写入失败后重新打开会话能够再次尝试，并确认成功后才落去重标记。

## 处理记录

### EV-01a2711baf437a7baef4a2b88b3c4bd7：发现

- 时间：2026-12-14T04:32:22+0800
- 操作：review/incremental
- 执行者：ai；unknown/unknown；会话 unknown
- 输入快照：f291a9f5978706ad18a54c3488e35c8df93b8057
- 输出快照：同输入
- 状态：未登记 → Open
- 结论：`#apply()` 吞掉工具写入异常后仍登记已应用，恢复逻辑按该标记跳过，形成可复现的持久丢写入。
- 验证：静态复核 `agent-conversation.service.ts`、`agent-messages.ts` 和对应测试；未修改业务代码，未将测试现有的错误断言视为正确行为。
- 剩余事项：修复状态机与回归测试，确认失败重试不会重复成功写入，也不会丢掉未应用操作。
