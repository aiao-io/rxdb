---
id: RV-01a2355815957495acce9fc833226e2d
title: '账号菜单的「登录」把含邀请片段的当前地址编码进 redirect 查询参数'
project: 'admin-collaboration'
status: Open
severity: 'P3'
anchors: ['rxdb-admin-template/packages/collaboration/src/client/account-menu.ts#mountAccount']
affected_projects: ['rxdb-admin-template-react', 'rxdb-admin-template-angular', 'rxdb-admin-template-vue']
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

# RV-01a2355815957495acce9fc833226e2d：账号菜单的「登录」把含邀请片段的当前地址编码进 redirect 查询参数

## 问题与影响

ADMIN-US-245 把三端门禁的 `loginUrl()` 改成「`redirect` 只带路径与查询，邀请片段原样留在登录页自己地址的片段里」，保证明文邀请令牌不进任何请求地址。协作包的账号菜单另有一份登录地址的拼法：未登录时的「登录」按钮把 `currentUrl()` 整个 `encodeURIComponent` 进 `redirect`，而三端传入的 `currentUrl()` 都是「路径 + 查询 + 片段」。地址带着 `#join=…` 时点它，明文令牌就进了登录页地址的查询串：留在会话历史里，刷新登录页即进入请求行与静态站点的访问日志，登录页之后的同源请求的 `Referer` 也带着整条地址。

触发条件：账号菜单只在外壳里，外壳要先登录；三端在身份丢失（退出、会话失效）时由根组件立即导航到 `loginUrl(...)`。所以在当前三端里，「登录」按钮只在「会话变为空、菜单已按会话变化重绘」与「根组件的导航完成」之间出现，要恰好在这段时间里点到它（例如在落地卡片上点「换用其他账号」之后）。但组件的公开约定（`AccountMenuOptions.currentUrl` 的 TSDoc 写明「未登录时点「登录」，登录后回到这里」）与它的单测都把片段编码进查询参数，宿主只要在未登录时显示外壳就会直接暴露。

级别依据：当前三端几乎不可达，记 P3（同一条安全规则的两份实现已经分歧，后果具体：令牌进入请求地址），不是更高一级。

## 证据与根因

证据快照：工作区树 `22612170a8cab6a65b5e1777b6066c9037176b63`，基于 HEAD `6c3eda31694eb304f985ecb647de1222858c1385` 加未提交改动。工作区 blob（`git hash-object`，未写入对象库）：`account-menu.ts` `9156fdc40eb3c465b7e45d3b74aa5b470a0e5b4b`、`account-menu.spec.ts` `fa10493ec5cb05b3a2046a260181af93b7e8bce5`。

- `rxdb-admin-template/packages/collaboration/src/client/account-menu.ts:57`：``options.navigate(`/login?redirect=${encodeURIComponent(options.currentUrl())}`)``。
- `rxdb-admin-template/packages/collaboration/src/client/account-menu.ts:18-19`：`currentUrl` 的约定是「路径 + 查询 + 片段」。
- 三端都按这个约定传入片段：`rxdb-admin-template/apps/react/src/app/shell/account-menu.tsx:17`、`rxdb-admin-template/apps/angular/src/app/shell/account-menu.ts:23`、`rxdb-admin-template/apps/vue/src/app/shell/account-menu.vue:18`（都是 `${pathname}${search}${hash}`）。
- 单测钉住了这个拼法：`rxdb-admin-template/packages/collaboration/src/client/account-menu.spec.ts:54` 断言导航到 `'/login?redirect=%2Fdashboard%3Ftab%3D1%23top'`，片段 `#top` 被编码进了查询参数。
- 菜单在会话变化时重绘（`account-menu.ts:151` 监听 `change`），会话变为空即显示「登录」。
- 对照：三端门禁的 `loginUrl()`（`rxdb-admin-template/apps/react/src/app/shell/auth-gate.ts:9`，Angular 与 Vue 的 `auth-gate.ts` 同名函数）只把 `#` 之前的部分编码进 `redirect`，片段接在登录页地址自己的片段上，并有「邀请片段不进查询参数」的单测；账号菜单这条路径没有随之修改。

## 修复方向

账号菜单的「登录」与门禁用同一条规则：`redirect` 只带路径与查询，片段接在登录页地址自己的片段上（可以把这条拼法收进协作包的 `auth` 入口，三端门禁与账号菜单共用；或让 `mountAccount` 接收宿主的 `loginUrl`）。同时改 `account-menu.spec.ts:54` 的期望，并补「`currentUrl` 带 `#join=…` 时，导航地址 `#` 之前不含 `join` 与令牌」的用例。三端宿主的调用方式不用改。

## 处理记录

### EV-01a235582f8d7ca49a4a322b1aa00d6b：发现

- 时间：2026-12-02T14:01:41+08:00
- 操作：review/independent（ADMIN-US-245 AC#18 的独立安全评审）
- 执行者：ai；anthropic/claude-opus-5-5；会话 1f51d789-ad79-4033-9dc6-215709f418dc（Claude Code 子 agent）
- 输入快照：工作区树 `22612170a8cab6a65b5e1777b6066c9037176b63`（基于 `6c3eda31694eb304f985ecb647de1222858c1385`）
- 输出快照：同输入（只写评审记录，不改代码与测试）
- 状态：未登记 → Open
- 结论：成立，见「问题与影响」与「证据与根因」；可达性在当前三端很低，已在级别依据里写明。
- 验证：读代码与单测得出；`account-menu.spec.ts` 的现有断言本身就是复现（片段被编码进 `redirect`）。未改代码、未另跑浏览器。
- 剩余事项：按修复方向修并补用例，再复核。
