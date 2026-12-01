# 开发与验收

- [ ] T001 [US1] 在 aiao-media/scripts/supabase/build-production-supabase-bundle.test.mjs 写先失败的真实 SQL 用例，验证保留、冲突、重试、拒绝和回滚。
- [ ] T002 [US1] 在 aiao-media/infra/supabase/migrations 新增单条写入重载；在 aiao-media/apps/admin/src/app/product-client.ts 接入。
- [ ] T003 [P] [US1] 在 aiao-media/apps/admin/src/app/admin-platform-config.spec.ts 复现无法单条维护，然后实现列表和表单。
- [ ] T004 [P] [US2] 在 aiao-media/apps/api/src 和 aiao-media/apps/web/src 补协议和页面红灯，再实现官方 multipart、响应和三种状态。
- [ ] T005 [US2] 在 aiao-media/apps/web-e2e 新增独立 Supabase 和模拟供应商浏览器流程，验证积分、作品恢复及 TTS。
- [ ] T006 更新 aiao-media/requirements/stories、产品使用和迁移说明。运行需求检查、受影响项目及完整门禁，审查并按行为提交。
