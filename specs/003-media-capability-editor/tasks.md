# 开发与验收

- [x] T001 [US1] 在 aiao-media/scripts/supabase/build-production-supabase-bundle.test.mjs 写先失败的真实 SQL 用例，验证保留、冲突、重试、拒绝和回滚。
- [x] T002 [US1] 在 aiao-media/infra/supabase/migrations 新增单条写入重载；在 aiao-media/apps/admin/src/app/product-client.ts 接入。
- [x] T003 [P] [US1] 在 aiao-media/apps/admin/src/app/admin-platform-config.spec.ts 复现无法单条维护，然后实现列表和表单。
- [x] T004 [P] [US2] 在 aiao-media/apps/api/src 和 aiao-media/apps/web/src 补协议和页面红灯，再实现官方 multipart、响应和三种状态。
- [x] T005 [US2] 在 aiao-media/apps/web-e2e 新增独立 Supabase 和模拟供应商浏览器流程，验证积分、作品恢复及 TTS。
- [x] T006 更新 aiao-media/requirements/stories、产品使用和迁移说明。运行需求检查、受影响项目及完整门禁，审查并按行为提交。

## 本地验收

- 隔离浏览器回归用 `pnpm nx run aiao-media-e2e:capability-supabase-e2e`。两条用例均通过，覆盖批量预览、单条维护、公开目录、复制下载及作品库恢复。普通用户转写只记一笔 -3，删除 ASR 后原 TTS 仍可解码播放，只记一笔 -1。
- 两个管理员写请求竞争同一修订，分别返回 200 和 409。重放成功请求得到相同回执，仅一条审计。SQL 包 43 项通过，覆盖修改积分保留凭据、显式换密钥、无权限拒绝和失败回滚。
- `aiao-media-e2e:multimodal-e2e` 4 项通过，`aiao-media-api:relay-test` 37 项通过。后者覆盖自动识别、指定语言和原生配音协议。
- Admin 单测 216 项、Web 单测 988 项、Worker API 单测 48 项通过。产品脚本测试通过 96 项。Admin 和 Web 的生产构建、受影响产品项目的类型检查和 Lint 均通过。
- 产品需求检查通过 17 项，仓库需求一致性检查通过 160 个故事。本机开发库已应用迁移 029，迁移前后的配置行摘要一致；浏览器回归数据位于独立的临时 Supabase。
- 仓库原始命令 `pnpm test-all` 以默认 `main` 为基线通过，覆盖 122 个项目、497 个任务，其中 442 个命中本地缓存。Admin 和用户端本地入口均返回 HTTP 200。
- 全仓门禁复验中，看板截止日断言现兼容「今天到期」提示，Angular、React 整套浏览器测试分别通过 238、233 项。Vue 的 216 项中，215 项首次通过，另 1 项键盘焦点用例重试通过，并已单独关闭重试复验。Electron 中断恢复用例在触发上传前开始观察写入，关闭重试连续通过 3 次，Electron 整套通过 58 项。补齐标准 Chromium 后，扩展用例关闭重试通过 2 项。
- 真实 MiniMax 账号的鉴权、识别质量、实际供应商账单与上线验收单独执行。
