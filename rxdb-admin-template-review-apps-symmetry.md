# rxdb-admin-template 深度评审意见 —— 三端应用横向对比与 collaboration client 公共 API

- 评审范围：`rxdb-admin-template/apps/{angular,react,vue}` 三端横向对比 + `rxdb-admin-template/packages/collaboration/src/client` 公共 API。
- 评审方式：只读逐文件对比（路由与页面集合、功能清单、实体/仓储注册、i18n key、对外组件与 API 形状、行为差异），逐字核对代码证据。
- 评审结论：发现 2 条问题（1 major / 1 minor），均为三框架对称性问题。

## 问题 1（major）：分支改动页为 Angular 独有，React/Vue 无对应能力

协作包的 `mountBranchChanges` 是可选宿主挂载，**只有 Angular 传入**：

- `rxdb-admin-template/apps/angular/src/app/pages/space-page.ts:134` —— `mountCollaboration` 里接上 `mountBranchChanges`，用 `BranchChangesPage`（提交列表 + 逐条记录 + `EntityFormComponent` 表单渲染的字段详情，见 `apps/angular/src/app/pages/branch-changes-page.ts`）渲染整页。
- `apps/react/src/app/pages/space-page.tsx:84` 与 `apps/vue/src/app/pages/space-page.vue:94` 的 `mountCollaboration` 调用**没有**该选项。

后果（协作包内同一动作三端路径不同）：

- `packages/collaboration/src/client/mount.ts:613` —— `openChanges: options.mountBranchChanges ? branch => options.route.navigate(branchChangesPath(branch)) : undefined`：React/Vue 端分支页没有「查看改动」导航入口。
- `packages/collaboration/src/client/branches-view.ts:24`、`:531` —— 注释明写「宿主给了 `openChanges`（Angular）时走它；否则……只读面板」：React/Vue 落到只有「净改动 + 版本列表、只有关闭一个动作」的 `branch-changes-panel`，没有提交浏览、记录分类与表单详情。
- `packages/collaboration/src/client/mount.ts:668-669` —— 地址 `/history?view=changes&branch=…` 只有 Angular 打开分支改动页，React/Vue 落到「我的修改」页。

此外 `requirements/` 下没有任何故事引用 `mountBranchChanges` 或 `branch-changes-page`：该端独有功能没有需求与三端验收背书。违反铁律「三框架同功能同 API，单端缺失 = 未完成」。

**建议**：把分支改动整页能力并入协作包原生 DOM 供三端共用，或 React/Vue 各补一个宿主页（走同一个 `mountBranchChanges` 契约）；补故事 AC 与三端 e2e 后重收口。

## 问题 2（minor）：实体壳对非规范地址的兜底三端不一致

- Angular `apps/angular/src/app/pages/entity-shell.ts:41` —— `if (path === base)`：只有地址精确等于 `/entities` 才重定向到首个可见实体；`/entities/<单段>`、`/entities/` 这类地址壳页挂载但路由出口为空，用户停在空白内容区。
- React `apps/react/src/app/pages/entity-shell.tsx:19` —— `if (namespace === undefined || name === undefined)`：按参数缺失判定，这类地址重定向到首个实体。
- Vue `apps/vue/src/app/pages/entity-shell.vue:15` —— `if (!route.params['namespace'] && !route.params['name'] && first)`：同 React。

**影响**：手改地址或外部链接指向 `/entities/foo`（或尾斜杠 `/entities/`）时，Angular 停在无引导的空壳页，React/Vue 落到首个实体页。

**建议**：Angular 改为「当前没有子路由参数」或对 `/entities/<任意单段>` 同样重定向，与另两端对齐（并补一条单测覆盖非规范地址）。

## 已验证对称、无问题的项

- 实体/仓储注册：三端 `entities/` 五个文件（asset/planning/workbench/registry/labels）逐字节一致。
- i18n key 集合：`i18n/page-messages.ts`、`i18n/domain-messages.ts`、`i18n/workbench-i18n.ts` 三端一致。
- 路由清单与工作台段：三端都由协作包的 `deliveredSpaceRoutes` / `retiredSpaceRoutes` 生成；旧地址（`/s`、`/local`、`/collaboration`）、兜底重定向、邀请片段保留三端等价。
- 外壳组件：account-menu、pushable-badge、sync-slot、space-access-gate、workbench-unreachable、login-page、entity-list-page、asset-category-create 逐项对比，只有框架胶水差异，行为一致（含 `data-unsaved-input`、只读说明、空态、记录清单等 testid 契约）。
- 离开拦截：三端都接 `canLeaveSpace`（React `useBlocker` / Angular `canActivateChild` / Vue `beforeEach`），会话失效时放行的语义一致。
- `app.config.json`：三端仅 `dbName` / `storagePrefix` 按部署隔离不同，其余一致。
- 无任一应用导入另一个应用的 `src/*`。
- collaboration client 公共 API：无 `any`、导出均有中文 TSDoc、无前端 secret（Supabase 用公开 `/config` 的 anon key 形态）；`SpaceRouteBridge`、`mountCollaboration` 选项除 `mountBranchChanges` 外三端传入内容对称。

## 备注（核实后不列为问题的代码级差异）

- `followSessionAccount().signedOut` 只有 Angular 带「已在登录页就返回」守卫（`apps/angular/src/app/app.ts:196-200`），React/Vue 没有——但 React/Vue 的根布局在 `/login` 上根本不挂载（未订阅），行为结果等价，不列问题。
- Angular 的 `requireSpaceLeave` 只挂 `''` 子路由、不拦到 `/login` 的 SPA 导航，而 React/Vue 拦一切导航——但退出账号先清会话再导航，守卫对「会话已失效」放行，实际触发场景不存在，不列问题。
- Angular `team-database.ts` 多传 `wasmUrl`（构建方式差异）与 `space-database.ts` 的 `SpaceDialog`/`closeOnNavigation: false`（CDK 对话框差异），均有注释说明且为框架固有差异，不列问题。
