---
id: MEDIA-US-208
product: aiao-media
title: Supabase 后台直连与特权 Edge Function 边界
status: In Review
priority: High
epic: MEDIA-EPIC-003
created: 2026-11-15
updated: 2026-12-06
dependsOn: [MEDIA-US-201, MEDIA-US-203]
tags: [supabase, auth, admin, edge-function, rls]
---

# 用户故事：Supabase 后台直连与特权 Edge Function 边界

## 作为/我想要/以便

**作为** 平台管理员

**我想要** 后台普通业务数据直接调用 Supabase，涉及 Auth Admin、封禁用户和 service role 的操作经过 Edge Function

**以便** 减少 Cloudflare 代理层，同时保证浏览器拿不到平台级特权

## 范围边界

### In Scope

- Admin 使用 Supabase Auth 登录、刷新、退出和会话恢复。
- 模板、策略、任务、用量、积分等普通业务查询通过 PostgREST、受保护 view 或普通 RPC 直连 Supabase。
- 普通 RPC 从 `auth.uid()` 和管理员 membership 判断操作者，不信任浏览器传入的 `userId`、`p_actor` 或角色字段。
- 用户列表、封禁/解禁、Auth Admin API、修改 `auth.users` 和其他 service role 操作由 Supabase Edge Function 提供。
- Edge Function 验证请求用户 JWT、管理员权限和账号状态，并在函数内部使用 secret/service role。
- 「媒体平台」支持按条新增、修改和确认删除。修改积分沿用目标凭据，其余能力及图片配置保持可用。每次只发送目标变更，服务端分配内部标识和修订。批量 JSON 导入保留变更预览。
- 管理员写操作保留 `request_id` 幂等、revision/CAS 和审计记录。
- 迁移期间保留旧 `/api/admin/*` 兼容路径，直到所有调用方切换完成。

### Out of Scope

- 浏览器持有 secret/service role。
- 通过 Edge Function 代理所有普通业务查询。
- 重新设计积分账本、图片 Storage 或生成任务业务规则。
- 让普通 RPC 直接修改 `auth.users`。

## 验收标准

| #   | 前置条件                                      | 操作                                   | 预期结果                                                                         | 状态 |
| --- | --------------------------------------------- | -------------------------------------- | -------------------------------------------------------------------------------- | ---- |
| 1   | Admin 使用有效 Supabase 账号                  | 登录、刷新页面、退出并重新登录         | 全流程由 Supabase Auth 完成；不再调用 `/api/admin/login` 交换密码                | ✅   |
| 2   | 管理员已登录                                  | 查询模板、策略、任务、用量或积分业务表 | 请求直接访问 PostgREST/RPC；响应受 RLS 和管理员授权约束                          | ✅   |
| 3   | 普通用户或匿名用户调用管理员 RPC              | 伪造 `p_actor`、`userId` 或管理员字段  | RPC 使用 `auth.uid()` 和数据库权限判断，伪造字段不能提升权限                     | ✅   |
| 4   | 有效管理员调用 Edge Function                  | 查询 Auth 用户或封禁/解禁用户          | Edge Function 验证 JWT 和管理员 membership 后执行；Auth Admin API 不暴露给浏览器 | ✅   |
| 5   | 匿名、普通用户、已撤权管理员调用特权 Function | 请求用户列表、封禁或 service role 操作 | 返回明确的 401/403；不执行任何特权写入                                           | ✅   |
| 6   | 管理员重复提交同一写操作                      | 使用相同 `request_id` 重放请求         | 业务结果只生效一次，审计记录不重复                                               | ✅   |
| 7   | 构建 Admin 生产包                             | 搜索浏览器 bundle 和网络请求           | 不包含 secret/service role；浏览器只使用 publishable/anon 兼容 key 和用户 JWT    | ✅   |
| 8   | 迁移切换期间旧 Admin 仍在线                   | 同时使用旧路径和新直连路径             | 旧路径可按兼容策略工作；新路径结果与旧路径一致，切换完成后旧路径可删除           | ✅   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过。

2026-12-06，8 条 AC 已通过，故事进入 In Review。AC2 中的积分直连限于当前管理员本人的账本。读取其他账号的积分、调整任意账号的积分及查询 Auth 用户目录均经过特权 Edge Function。国内与海外正式项目的切换、旧入口下线仍待发布验收。

## 交付阶段

| 阶段 | 范围                            | 关闭条件                                  |
| ---- | ------------------------------- | ----------------------------------------- |
| A    | Admin Auth 统一和普通数据直连   | AC1–3 通过；旧登录代理无新调用方          |
| B    | Auth Admin 与封禁 Edge Function | AC4–5、AC7 通过；特权 key 仅存在服务端    |
| C    | 幂等、审计和兼容路径下线        | AC6、AC8 通过；旧 `/api/admin/*` 无调用方 |

## 技术笔记

Admin 已通过 [app.ts](../../../apps/admin/src/app/app.ts) 和 [admin-auth.ts](../../../apps/admin/src/app/admin-auth.ts) 直连 Supabase Auth；[product-client.ts](../../../apps/admin/src/app/product-client.ts) 将普通 PostgREST/RPC 与 `admin-api` Edge Function 分流。旧 Worker 入口仍保留兼容窗口。普通 RPC 必须使用 `auth.uid()`、RLS 或等价的调用者身份检查；Edge Function 才能使用 secret/service role。

## 当前实现证据

- **AC2、AC8**。在一次性 Supabase 上运行生产版 Admin 和旧 Worker。两种入口读取同一管理员的 51 条积分流水，两页分别为 50 条和 1 条，余额 51，完整流水字段与顺序一致。浏览器查另一账号的空账本走 Edge。模板和策略页读到同一组已保存草稿；按模型筛选后，两个入口返回同一条任务，应用上报计数均为 3，供应商用量均标为未知。
- **用量上限回归**。旧 Worker 和 Edge 的兼容入口原先将恰好 10,000 条误报为截断，并漏填单币种核验费用。两者现在探测是否有第 10,001 条再标记截断。单元测试覆盖两个边界，均断言已汇总的 10,000 条保留单币种费用。
- **AC7**。`pnpm nx run aiao-media-admin:bundle-security` 扫描生产静态产物，发现 0 个疑似凭据和 0 个旧登录调用方。隔离 Chrome 验证登录使用公开 anon key，受测 PostgREST/RPC 和 Edge 请求使用同一公开 key 及当前管理员的 authenticated JWT。该流程中浏览器没有访问旧 Worker 管理路径。
- **复验入口**。[隔离浏览器用例](../../../apps/web-e2e/src/product-local.spec.mts)由 `pnpm nx run aiao-media-e2e:capability-supabase-e2e` 执行，5/5 通过，其中 3 项覆盖本故事。Admin、Worker、Edge 的单元和脚本测试覆盖本人读取、管理员撤权、游标校验与用量上限。既有迁移验收见 `aiao-media:production-bundle-test`。
- **发布待验**。旧 Web 客户端仍保有兼容调用。两个正式区域需在切换后核实登录、业务读取与旧路径实际流量，再判断下线时间。

## 实现文件

- `aiao-media/apps/admin/src/app/app.ts` — Admin Auth 会话接线。
- `aiao-media/apps/admin/src/app/product-client.ts` — 普通业务直连和 Edge Function 调用切换。
- `aiao-media/apps/api/src/admin-api.ts` — 迁移期间旧 Worker 兼容入口。
- `aiao-media/infra/supabase/migrations/` — RLS、管理员 membership、RPC 和审计迁移。
- `aiao-media/infra/supabase/functions/admin-api/` — 目标特权 Edge Function。

## References

- [架构评审](../../plans/supabase-first-architecture-review-20261115.md#4-后台直接调用-supabase但特权操作必须经过-edge-function)
- [MEDIA-US-201 Supabase 账号与资源授权](MEDIA-US-201-sessions.md)
- [MEDIA-US-203 跨用户业务后台管理](MEDIA-US-203-business-admin.md)
- [需求约定](../../CONVENTIONS.md)
