---
id: RV-01a23558153a7b788b7716c64697eb6b
title: '已拒绝邀请的重复拒绝每次都写审计与回执并推进修订号，非成员可无限追加'
project: 'admin-collaboration'
status: Open
severity: 'P2'
anchors:
  [
    'rxdb-admin-template/packages/collaboration/src/server/membership.ts#decline',
    'rxdb-admin-template/packages/collaboration/src/server/engine.ts#execute'
  ]
affected_projects: []
related_findings: []
found_on_branch: 'refs/heads/admin-template'
found_view: worktree
found_snapshot: '22612170a8cab6a65b5e1777b6066c9037176b63'
found_range: project
found_base: null
created: 2026-12-02
updated: 2026-12-02
pr: null
---

# RV-01a23558153a7b788b7716c64697eb6b：已拒绝邀请的重复拒绝每次都写审计与回执并推进修订号，非成员可无限追加

## 问题与影响

拒绝邀请命令对非成员免去「先有 read」检查（ADMIN-US-245）。邀请已经是已拒绝时，同一受邀人换一个新的操作号再发拒绝，`decline()` 按设计「按邀请状态返回原结果」，不改状态、不发通知；但引擎随后照常给这次空操作追加一条 `decline_invite` 审计、一条回执，并把工作台修订号加一。PostgreSQL 写回据此做一次过期回执清理、更新版本行，并向 `collab:<团队>:<应用>` 频道广播一条 `audit` 类失效通知，在线成员各自重读一次工作区行。重放分支排在有效期判断之前，邀请过期之后照样如此。

后果：

- 持有已拒绝邀请的链接、且登录邮箱与受邀邮箱一致的人（他还不是成员）可以用脚本无限追加工作台审计行与回执行，每一次都让全体在线成员收到一次失效广播。免去 read 检查之后，这是非成员唯一一条「不改变任何业务状态却能写入工作台」的路径：接受被拒时整笔回滚，什么都不写；首次拒绝只生效一次。
- 正常界面上也会多记：两个标签页都停在可加入的卡片上，先后点「确认拒绝」，第二个拿到成功，审计里出现两条拒绝邀请，与 AC#3「审计有一条拒绝邀请」、AC#11「拒绝只生效一次」的口径不一致。

级别依据：只有受邀邮箱的持有者拿着那份已拒绝的链接才能触发，不改成员关系与邀请状态，管理员撤销这份邀请即可止住（撤销之后再拒绝按失效被拒，不写入），因此记 P2（少见路径上的审计失真与写放大），不是 P1。

## 证据与根因

证据快照：工作区树 `22612170a8cab6a65b5e1777b6066c9037176b63`，基于 HEAD `6c3eda31694eb304f985ecb647de1222858c1385` 加未提交改动。下列文件的工作区 blob（`git hash-object`，未写入对象库）：`membership.ts` `8db3f3817cb177cfeff890531f926bdd87820505`、`engine.ts` `6acb1e3d24e73f395829c40db0c8f2336c540fdb`、`pg-workspace.ts` `7950a4fdcb93aa5f028cc7f15e3ff27f05328fbc`、`invitations.spec.ts` `1b1fbcd6121df2406e32cb69c7c44bf206178482`。

调用链：

1. `rxdb-admin-template/packages/collaboration/src/server/engine.ts:156`：`decline_invite` 属于 `fromInvitee`，不做 `authorize(read)`；`engine.ts:157-158` 只有操作号相同才走回执。
2. `rxdb-admin-template/packages/collaboration/src/server/membership.ts:254-256`：身份核对（`invitationOf()`）通过后，`if (invitation.state === 'declined') return result;` 直接返回，不改状态、不发通知，也没有把「这是空操作」告诉引擎；这一行在 `demandUsable()`（`membership.ts:257`）之前，有效期不参与。
3. `rxdb-admin-template/packages/collaboration/src/server/engine.ts:169-184`：`next.audit.push(...)`、`next.receipts[command.operationId] = ...`、`next.revision++` 对每一次不走回执的执行都无条件发生。
4. `rxdb-admin-template/packages/collaboration/src/server/state-changes.ts:165` 因修订号变化判 `revised`；`rxdb-admin-template/packages/collaboration/src/server/pg-workspace.ts:438-442` 写审计与回执之后进入 `sweep()` 与 `publish()`；`pg-workspace.ts:449` 起更新版本行并广播；`rxdb-admin-template/packages/collaboration/src/server/signal.ts:37` 把这次变化标成 `audit` 类。

复现（临时探针，跑完已删除）：在内存工作台（`MemoryWorkspace`，与 PostgreSQL 跑同一份引擎）上由管理员 `invite`，受邀人以 `op-0` 拒绝，再以 `op-1`～`op-5` 各拒绝一次。结果：`decline_invite` 审计 6 条，修订号 +5，回执 +5，通知 +0；最后一次写回的局部差异 `revised: true`，`broadcastOf()` 给出 `{"kinds":["audit"],"prIds":[],"noticeUserIds":[]}`。把时钟拨到邀请过期之后 30 天再以新操作号拒绝一次，审计仍 +1，受邀人仍不是成员。

测试缺口：`rxdb-admin-template/packages/collaboration/src/server/invitations.spec.ts:227-238` 的注释写「新的操作 ID……不再产生通知与状态变化」，断言只覆盖通知条数与邀请状态，没有断言审计条数、回执与修订号不变，所以现有用例对这个问题是绿的。

## 修复方向

- 已拒绝邀请的状态重放改成纯读：仍返回 `{ invitationId }`，但不追加审计与回执、不推进修订号（例如成员命令给出「无变化」的结果，引擎据此跳过 `engine.ts:169-184` 的三步；或引擎在写审计之前比较副本与原状态的差异）。同一操作号的重试不依赖这条回执也能得到同一结果（再走一次仍是空操作）。
- 同类模式：同一成员重复接受已接受的邀请（`membership.ts:228-229`）也每次写审计，但调用者已是成员、本来就有别的写入口，不在本条范围；修拒绝时可以一并统一。只改服务端，三端绑定与客户端不受影响。
- 回归：内存引擎上「新操作号再拒绝」断言审计条数、回执、修订号都不变；过期之后再拒绝同样不写；PostgreSQL 仓储上断言不更新版本行、不广播（`repository.integration.spec.ts`）。

## 处理记录

### EV-01a235582ef073118060f173041e4bca：发现

- 时间：2026-12-02T14:01:41+08:00
- 操作：review/independent（ADMIN-US-245 AC#18 的独立安全评审）
- 执行者：ai；anthropic/claude-opus-5-5；会话 1f51d789-ad79-4033-9dc6-215709f418dc（Claude Code 子 agent）
- 输入快照：工作区树 `22612170a8cab6a65b5e1777b6066c9037176b63`（基于 `6c3eda31694eb304f985ecb647de1222858c1385`）
- 输出快照：同输入（只写评审记录，不改代码与测试）
- 状态：未登记 → Open
- 结论：成立，见「问题与影响」与「证据与根因」。
- 验证：在 `rxdb-admin-template/packages/collaboration` 下 `npx vitest run src/server/invitations.spec.ts src/server/invitation-preview.spec.ts src/server/handler.spec.ts src/server/monitor.spec.ts src/client/invitation-card.spec.ts src/client/invitation-link.spec.ts --coverage.enabled=false`（Node 26.12.0）全部通过，现有用例不覆盖本问题；临时探针放在 `tmp/admin-review-245/`，两条用例通过、输出如上，跑完删除。
- 剩余事项：按修复方向修并补回归，再复核。
