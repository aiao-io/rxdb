---
id: RV-01a23953483779e695598ab503445471
title: '退回修改与必须处理的讨论按分支拦截可被「另存为新分支」绕开：另存出的新分支不带原分支上仍生效的拦截项，一键合并或重新送审即可把被退回的内容并进主干'
project: 'admin-collaboration'
status: Open
severity: 'P2'
anchors:
  [
    'rxdb-admin-template/packages/collaboration/src/server/tasks.ts#fork',
    'rxdb-admin-template/packages/collaboration/src/server/governance.ts#branchBlocking',
    'rxdb-admin-template/packages/collaboration/src/server/tasks.ts#mergeBranchGuards'
  ]
affected_projects: []
related_findings: []
found_on_branch: 'refs/heads/admin-template'
found_view: worktree
found_snapshot: '42b84bd3ea5e668b2f7785cf9bbdc2cf307dd66b'
found_range: branch
found_base: '8131c8c4d62b7223f881043f2bea660118fc59e5'
created: 2026-12-03
updated: 2026-12-03
pr: null
---

# RV-01a23953483779e695598ab503445471：退回修改与必须处理的讨论按分支拦截可被「另存为新分支」绕开：另存出的新分支不带原分支上仍生效的拦截项，一键合并或重新送审即可把被退回的内容并进主干

## 问题与影响

ADMIN-US-262 步骤五（AC#13，C12 2026-12-03 拍板「退回修改与必须处理的讨论按分支延续」）让仍生效的退回修改与必须处理的讨论拦下**这条分支**的一键合并与其上任何一条变更请求的合并。拍板时放弃的选项写明了要堵的就是「重新送审后自己合并仍能绕开」。

判定按分支标识取变更请求：`branchBlocking(state, taskId)` 只看 `pr.taskId === taskId` 的变更请求。另存为新分支（`fork` 命令）会建出一个新标识的分支，起点与原分支相同，历史含原分支截至分叉点的全部已推送版本，并记下 `originTaskId`，但不检查、也不继承原分支上仍生效的拦截项。所以分支所有者另存一次之后：

- 无需审核档、有合并权：对新分支一键合并（`merge_branch`）即成功。审核者乙退回修改的那些内容进入主干，乙的退回修改与未解决的必须处理讨论都不再拦。原分支上的变更请求即使还在审核中、没有撤回，也同样绕得开。
- 没有合并权或需要审核档：对新分支送审，得到一条没有拦截项的新变更请求。变更请求页按分支列出拦截项，看不到原分支上乙的意见，其他审核者或合并者可能在不知情的情况下批准、合并。

触发路径：绕过界面对自己的任何分支发 `fork`；界面上「需要处理」里分叉（diverged）条目的「另存为新分支」与已合并分支上的同名入口也走这条命令，所以分叉之后另存这一正常流程同样会悄悄丢掉原分支上的拦截项。

级别依据：要分支所有者主动另存（或走分叉后另存的流程），不越过合并权与审批阶段的授权。此外分支所有者总能在新分支上手工重做同样的修改，按分支拦截本来就挡不住执意绕开的所有者。所以不是 P1。但另存一次就把审核者针对这些版本给出的意见丢掉，使拍板要堵的那一类绕开（换一条变更请求或分支再合）只多一条命令就能做到，属于少见路径上与已拍板规则不符的行为，记 P2。

## 证据与根因

证据快照：工作区树 `42b84bd3ea5e668b2f7785cf9bbdc2cf307dd66b`（基于 HEAD `8131c8c4d62b7223f881043f2bea660118fc59e5` 加未提交改动），`tasks.ts` blob `5a707acf42de0c247f99bab0d1d693324fde34c7`，`governance.ts` blob `5354cccea807fad03632a5a63171c340f5d33ad5`。

- `rxdb-admin-template/packages/collaboration/src/server/tasks.ts:377-393`（`fork()`）：只核对原分支的所有者与编辑权、新标识未占用、分叉起点在原分支的路径上，然后建出 `{ ...original, id: command.id, head, ownerId: user.id, originTaskId: original.id }`。不读、也不判定原分支名下的审核记录与讨论。
- `rxdb-admin-template/packages/collaboration/src/server/governance.ts:84-91`（`branchBlocking()`）：`Object.values(state.prs).filter(pr => pr.taskId === taskId)`，只认这一个分支标识，不沿 `originTaskId` 追溯。
- `rxdb-admin-template/packages/collaboration/src/server/tasks.ts:244`（`mergeBranchGuards()` 末尾的 `assertBranchClear(state, task.id)`）与 `governance.ts:458`（`mergeGuards()`）：新分支名下没有变更请求，判定为空，放行。
- 界面入口：`rxdb-admin-template/packages/collaboration/src/client/sync-workbench.ts` 的分叉条目给出 `attentionActions.fork`，执行即 `controller.fork(name)`，见 `client/controller.ts` 的 `fork()`（`run({ type: 'fork', … })`）。

复现（临时探针 `tmp/review-262/repro/fork-bypass.repro.spec.ts`，沿用 `branch-blockers.spec.ts` 的夹具：无需审核档，合并者甲的分支「调价」，A 上有乙的退回修改与未解决的必须处理讨论）：

- A 撤回之后：对原分支一键合并被拒（`review`）；甲另存为 `copy`，在原分支头上加一个无关的版本，再对 `copy` 一键合并，成功，主干带上了乙退回修改的记录 `d`；这时原分支上按分支仍生效的退回修改还有 1 条。
- A 仍在审核中、没有撤回：同样另存之后一键合并成功，A 停在审核中。

## 修复方向

需要产品负责人先定口径，再改：

- 另存继承拦截项（推荐）：判定按分支沿 `originTaskId` 追溯，原分支名下仍生效的退回修改与必须处理讨论同样拦下新分支的合并与一键合并。被拒时写明拦在原分支哪条变更请求的哪一项上；解除方式不变（在新变更请求上批准、撤销、在原变更请求上解决讨论）。`fork` 与 `merge`、`merge_branch` 的预读要随之读到原分支名下的审核记录与必须处理讨论。
- 或者：原分支上有仍生效的拦截项时拒绝另存（这会挡住分叉之后另存的正常流程，需要另给出路）。
- 或者：接受这一限制，在 C12 与 AC#13 里写明另存会丢掉拦截项，由维护者按转移表把本条记为 Accepted。
- 无论哪种，都在 `branch-blockers.spec.ts` 补「另存之后一键合并、送审之后合并」的用例。三端只读服务端结果，不涉及绑定。

## 处理记录

### EV-01a239534a7f7dcc9e315f78a2ab5bce：发现

- 时间：2026-12-03T08:34:49+08:00
- 操作：review/independent（ADMIN-US-262 步骤五与之后改动的增量独立评审，range=branch，base=HEAD）
- 执行者：ai；anthropic/claude-opus-5-5；会话 unknown
- 输入快照：工作区树 `42b84bd3ea5e668b2f7785cf9bbdc2cf307dd66b`（基于 `8131c8c4d62b7223f881043f2bea660118fc59e5`）
- 输出快照：同输入（只写评审记录，不改代码与测试）
- 状态：未登记 → Open
- 结论：成立，见「问题与影响」与「证据与根因」。
- 验证：在 `rxdb-admin-template/packages/collaboration` 下用临时配置 `tmp/review-262/repro/vitest.repro.config.mts` 跑 `../../../node_modules/.bin/vitest run --config <该配置> --coverage.enabled=false --silent=false fork-bypass`（Node 26.12.0），两条探针通过，输出：
  - `{"case":"withdrawn","original":"review","forkMerge":true,"mainMoved":true,"hasBlockedContent":true,"blockersOnOriginal":1}`
  - `{"case":"in-review","forkMerge":true,"hasBlockedContent":true,"aStatus":"review"}`
- 剩余事项：产品负责人定口径，之后按修复方向修并补回归，再复核。
