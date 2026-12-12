# 实施计划

Admin 的 ProductClient.directAdmin 通过 PostgREST 调用带当前 JWT 的 self_read / self_write。迁移 028 的数组替换语义保留。新增 self_write 的三参数命名重载，参数为 p_revision、p_request_id、p_change（包含 action 与 entry），避免旧 SQL 四参数调用产生歧义。create 的 entry 是完整配置，服务端分配 providerInstanceId 和 providerRevision；update/delete 的 entry 是 {target, changes?}，target 是原公开四元组。update 在行内合并变更，递增该能力修订号。只通过明确传入的 apiKey 轮换凭据，凭据引用也须原样保留。

沿用配置级事务锁、修订检查、管理员授权、回执与审计；重复投递以原命令匹配，操作失败回滚。普通表单使用独立的 EntityFormComponent，私密输入短暂保存在组件内存。编辑时只向服务端发送变更。保留批量编辑器及预览。

MiniMax 原生协议依据 [官方 API](https://platform.minimax.io/docs/api-reference/speech-to-text.md)。Worker 复用输入上传与鉴权，按原生路径发 multipart 请求；按公开契约生成转写结果，保留旧适配。用户端区分请求错误、空目录和输入校验错误。

## 宪章与验证

TS strict、Lint 零警告；UI 和服务端先红后绿，真实隔离 Supabase 验证角色、版本和重放，保留原有跨端契约。Angular 产品专用界面复用现有表单。一次保存只发一次写 RPC，测量本地事务耗时。用独立 Compose 项目、端口、卷及临时测试凭据，禁用含密码的浏览器产物，仅用模拟上游。最后运行需求检查、受影响目标和 test-all。
