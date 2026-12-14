# Aiao Media

self-hosted 与 Cloudflare 安装后首次访问统一进入 `/admin/`，配置账号服务和管理员邮箱、密码；步骤与恢复边界见[首次安装](deploy/installation.md)。

在仓库根目录启动本地开发环境：

```bash
pnpm nx dev aiao-media
```

需要 Node.js 26+、pnpm 和已启动的 Docker。首次运行自动初始化本地 Supabase 配置、拉起容器并迁移数据库、启动 Studio 管理页面，之后启动三个支持热更新的应用。

Web、Admin 和 API 就绪后自动打开[开发导航](http://127.0.0.1:8787/)，集中展示服务用途、入口、测试账号与密码、数据库连接信息，支持一键复制。测试账号在启动时自动创建并确认邮箱；再次启动保留账号 ID 和已有数据，恢复默认测试密码。管理员账号可登录独立 Admin，开发环境沿用预置账号，不执行生产安装向导。

Admin 使用 `rx-admin-template-angular` 的后台外壳：认证和首次安装仍由 Aiao Media API 负责，登录后通过模板的侧栏、主题、页签、偏好设置和命令面板管理用户、模板、平台积分、任务用量与操作审计。

无需自动打开浏览器时使用 `AIAO_DEV_OPEN=false pnpm nx dev aiao-media`。

| 服务              | 地址                                |
| ----------------- | ----------------------------------- |
| Web               | http://localhost:4300               |
| 开发导航          | http://127.0.0.1:8787/              |
| Admin             | http://localhost:4302               |
| API               | http://127.0.0.1:8787/api/templates |
| Supabase 管理页面 | http://127.0.0.1:54323              |
| Supabase API 网关 | http://127.0.0.1:54321              |
| PostgreSQL        | `127.0.0.1:54322`                   |
| 注册确认邮件      | http://127.0.0.1:54324              |

端口固定，Supabase 端口统一维护在已提交的 `infra/supabase/ports.env`；私有 `.env` 中的旧端口值不会生效。查看数据库、账号和 SQL 编辑器请打开 Studio；API 网关的根路径返回 404。Web 与 Admin 的 `/api/**` 都转发到完整的本地 Worker。

端口冲突时先停止占用服务，再重试启动，不自动换号；失败提示会列出占用进程的 pid、命令与目录。多个检出目录使用同一套固定端口，不能同时启动；可用 `COMPOSE_PROJECT_NAME` 隔离数据卷，已有数据卷的密码须与对应 `.env` 一致。

交互终端默认使用 Nx TUI，可切换查看 Web、API、Admin 与数据库日志。使用 `pnpm nx dev aiao-media --tui=false` 输出普通日志。

Ctrl-C 停止应用与日志进程；Supabase 容器继续运行并保留数据。Nx 被强制终止（如 `kill -9`）时，API、开发导航与日志进程会在数秒内自行退出，不会遗留进程占住固定端口。停止数据库：

```bash
pnpm nx run aiao-media:supabase-down
```

开发配置从 `infra/supabase/ports.env` 读取固定端口，从本地 `infra/supabase/.env` 读取凭据，不覆盖已有的 Worker `.dev.vars`。本地 Worker 的临时配置和服务端密钥生成在忽略的 `apps/api/.wrangler/local-dev/`，Web 应用只接收本地 URL 和公开 anon Key。

开发导航只由绑定 `127.0.0.1` 的本地 Worker 提供，包含本地测试账号和数据库密码，不进入 Web 静态资源或生产部署产物。JWT secret 和 service role key 不写入导航页面。

仅开发前端可继续使用 `pnpm nx serve aiao-media`，不需要 Docker。多检出目录的数据库卷与端口隔离、账号验收和生产形态预览见 [Web 开发说明](apps/web/README.md)。

平台生图、ASR、TTS、音乐和视频生成经真实平台账号、平台模型和积分账本完成，服务端不接受浏览器提交的供应商地址或 Key。

### 已有配音时添加 MiniMax 转写

1. 登录[本地后台的媒体平台](http://localhost:4302/platforms)，选择「新增能力」→「MiniMax 语音转文字」。表单预填上游模型 `asr-1.0` 和转写路径，确认供应商地址与账号区域匹配，填写本条能力的 API Key 和每次积分，点击「保存能力」。
2. 刷新列表可看到原有 TTS 和新增 ASR。修改积分时，打开 ASR 行的「编辑」，保留已有密钥。删除时核对能力名称再确认。
3. 用户登录后打开 [/asr](http://localhost:4300/asr)，上传目录限制内的短 PCM WAV，选择自动识别或指定语言。生成后可复制、下载文本，刷新后在作品库查看。

图片模型与旧能力目录仍可使用 JSON 批量导入。预览中的「移除」表示确认后会删除的条目。只填写一个目录时另一个目录及其凭据会保留；`[]` 会清空对应目录。日常新增一个能力请使用列表中的「新增能力」。

本地开发入口会自动应用 schema 30（本地库若还是改名前的 `rxdb_*` 平台对象名，先原地改名）。已有 schema 28 的独立安装可从安装页取得 `/admin/upgrade-platform-capability.sql`。该迁移新增单条 RPC 和私有请求记录，沿用已有配置行及密钥，无需重新导入。已有 schema 29 的独立安装用 `/admin/upgrade-rx-rename.sql` 把平台对象从 `rxdb_*` 改成 `rx_*`，必须先于新版应用执行，顺序见[平台服务配置与运维](deploy/supabase/platform-services.md#平台对象改名schema-30)。

提示词模板在 Admin「模板」页编辑。在 `main` 配置分支提交并应用后，点击「发布模板到灵感页」，用户刷新即可读取新版。较早已应用的模板可在「待发布模板提交」中单独发布。新模板首次发布前须填写封面路径、替代文本、作者、来源和使用依据；已有公开版本只改标题时沿用原版署名。原创封面使用站内 /prompt-art/_.svg，社区参考封面使用 /image-examples/_.jpg 并填写 GitHub 或 X 的 HTTPS 来源链接。管理员可在「操作审计」展开模板发布记录，核对提交说明和发布时的展示字段差异。

`apps/api/.dev.vars` 只由开发脚本自动生成 Supabase Worker 基础凭据，不再作为图片、ASR、TTS、音乐或视频配置入口。首次启动后登录 Admin，在「媒体平台」中保存配置。图片模型的 `sizes/aspectRatios/qualities/complexities/counts`、Gemini 的 `imageOptions/thinkingLevels`，以及 ASR、TTS、音乐、视频的输入输出限制都在该页面维护。
现有 Supabase 项目先执行后台提供的 `/admin/upgrade-credits.sql`，包含 `012` 积分账本与 `013` 放弃封存迁移，在同一事务内升级；新项目初始化 SQL 包已同时包含两者。后台发放积分后，接单预占额度；上游失败或结果待核对释放预占。本机取得密文、解密并验证图片后通过 `/confirm` 幂等扣减；图片验证失败通过 `/discard` 释放预占。扣费应答丢失可用原任务令牌重试确认，不重复扣款。

服务端只加密暂存原始响应，不解析图片；Cloudflare 写入私有 R2，Node 写入私有数据目录。任务存储保存账号标识、额度、请求指纹、令牌摘要与状态。结清后删除结果；未取回结果在 24 小时后清理，清理前先确认积分已扣或已释放，账本故障时保留任务并重试。R2 的一天生命周期规则、真实客户端断开后的续接和 24 小时期满回收已在正式 Cloudflare 环境验收，记录见 [Cloudflare 实测](requirements/plans/relay-cloudflare-verification-20261115.md)；本地替身结果不能替代这些正式证据。
