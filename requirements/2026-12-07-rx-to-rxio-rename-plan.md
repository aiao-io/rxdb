# rx → rxio 重命名迁移方案（第二轮）

> 2026-12-07 · 分支 rx-rename（PR #255）· 状态：执行中
>
> 决策（2026-12-07 owner 拍板）：产品名由 `rx` 改为 `rxio`；**展示品牌一并改**——站点标题、导航、文档正文里的 RxDB 品牌字样改为 rxio（上游 rxdb.info 引用除外）。公开 API 保持 `Rx*` 前缀不变（RxDatabase / RxDB / RxCollection … 全部不动）；`rxdb_*` / `rxdb-*` 持久化标识符保持原值（与第一轮一致）。npm 非 scoped `rxio` 已被占（0.0.3），继续用 `@aiao` scope；`@aiao/rxio` 空闲。
>
> 第一轮方案（rxdb → rx）见 [2026-12-04-rxdb-to-rx-rename-plan.md](./2026-12-04-rxdb-to-rx-rename-plan.md)，本文保留其时决策原文。

## 1. 映射规则（本轮已全量执行）

| 家族     | 旧                                                                                                                    | 新                                      |
| -------- | --------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| 包名     | `@aiao/rx` / `@aiao/rx-*`                                                                                             | `@aiao/rxio` / `@aiao/rxio-*`           |
| 目录     | `packages/rx*`、`apps/dev-rx-*`                                                                                       | `packages/rxio*`、`apps/dev-rxio-*`     |
| 域名     | `rx.aiao.io`                                                                                                          | `rxio.aiao.io`                          |
| 仓库     | `aiao-io/rx`（GitHub 实为 `rxdb`）                                                                                    | `aiao-io/rxio`                          |
| skill    | `aiao-rx`                                                                                                             | `aiao-rxio`                             |
| 大写常量 | `RX_*`                                                                                                                | `RXIO_*`（含 `__AIAO_RXIO_DEVTOOLS__`） |
| 能力命名 | `rx:US-*`                                                                                                             | `rxio:US-*`                             |
| 运行名   | CSS `.rx-*`、选择器 `<rx-*`、i18n namespace `rx-*`、窗口标签 `rxio-devtools`                                          | 同步 rxio 化                            |
| 文件名   | docker/sql `rx-*.sql`、api-baseline `rx*.json`、reviews 子目录、i18n en api 树目录、`setup_rx*`、`rx.interface.ts` 等 | 同步 rxio 化                            |
| 品牌展示 | 文档/站点/界面文案 `RxDB`                                                                                             | `rxio`（代码内类名与上游引用除外）      |

## 2. 豁免（验收 grep 白名单）

- **API 标识符**：`RxDB` 类名与 `RxDBBranch` / `RxDBError` / `RxChange` 等全部 `Rx*` 导出；代码注释、代码围栏、行内代码里的 API 示例。
- **持久化标识符**：`rxdb_change` / `rxdb_migration` / `rxdb_branch` 等系统表名；`rxdb-sqlite-storage:` Web Lock；`rxdb.transaction_id` GUC；`rxdb-replay:*`；system namespace `rxdb`；capability `rxdb:US-*`；`RX_CHANGES_TOPIC` 值 `'rxdb:changes'`；`__rxdb_*` watermark/envelope/claim 常量值；golden 格式 id `aiao-rxdb-e2e-*`；`rxdb-demo-*` 夹具；`rxdb-benchmarks` OPFS 根；`DevRxDBElectron` productName；Tauri IPC `allow-rxdb-desktop-request`。
- **上游引用**：`rxdb.info` 链接与页面、`pubkey/rxdb`、README 致谢段落、`compare.md` 的对比表格。
- **历史记录**：`CHANGELOG.md`、`requirements/2026-12-04-rxdb-to-rx-rename-plan.md`、evidence 捕获日志。
- **局部标识符**：`rxdb` 小写变量（镜像 `RxDB` 实例的惯用名，如 `const rxdb = new RxDB(...)`）。

## 3. 已执行（提交在 PR #255 / 分支 rx-rename）

1. `chore(aiao): 包名与项目全量改名 rx → rxio` —— 59 个 packages、24 个 apps、nx 项目名、导入路径、域名、仓库 URL、skill、RXIO_* 常量、docker/sql 与 api-baseline 文件名、reviews 目录、i18n en api 树目录（git mv + 内容替换，自动豁免 rxjs / rxdb / SVG `rx=` 属性）。
2. `docs(aiao): 品牌展示 RxDB → rxio` —— 站点配置、文档正文（代码围栏与行内代码保护）、包描述、界面文案、devtools 面板与探针、日志前缀 `[rxio]`；上游引用行级豁免。
3. 补漏目录改名（`website/docs/plugins/rx-*` 与 en 镜像、`src/app/rx/`、devtools `src/rx/`）与派生产物重算（api-surface 63 包基线、coverage 基线、requirements 派生段落、package-graph 生成物）。
4. 修复品牌替换误伤的类/类型标识符（`class RxDB` 声明、declare module 接口增强、联合/交叉类型、`RxDB.init()` / `RxDB.connect()` 引用），核心与三端绑定测试恢复通过。

## 4. 外部步骤（合并/上线时执行，非仓库代码）

1. **GitHub 仓库改名**：PR #255 合并后，把 `aiao-io/rxdb` 直接改名为 `aiao-io/rxio`（GitHub 自动 301；不要先改成 `rx`）。本地各 checkout `git remote set-url`。时序：先合本 PR（codecov slug 已按 `aiao-io/rxio` 更新），后改仓库名，否则 Codecov OIDC 校验对不上。
2. **Cloudflare Pages**：新建/改名项目 `rxio`（`website.yml` / `website-preview-cleanup.yml` 已按 `--project-name=rxio` 更新，预览域 `pr-*.rxio.pages.dev`）；绑定 `rxio.aiao.io`，`rxdb.aiao.io` 301 长期保留。`rx.aiao.io` 从未创建，无需过渡。
3. **npm 发布**：`@aiao/rxio` 全系首发 `0.0.29`——改名 + 7→9 迁移合并发布（kind=migration + bridge.tag；浏览器 2FA 走用户终端脚本）；旧 `@aiao/rxdb-*` 全系 deprecated 指向新名（`@aiao/rx-*` 从未发布，无需处理）；发版后打 `v0.0.29` tag。
4. **Supabase / 部署侧**：docker/sql 文件名已改为 `rxio-*.sql`（库内对象仍 `rxdb_*` 命名，未动）；已部署项目按 migration 文档执行增量脚本。
5. **Cloudflare 资源（dev-rxio-p2p）**：worker 名 `aiao-rxio-p2p` 与 R2 桶 `aiao-rxio-p2p-files` 会按新名创建；旧线上数据在 p2p 产品线并入 aiao-pool 时一并迁移。
6. **下游**：aiao-desktop / aiao-model-design / aiao-pool / admin 等升级到 `@aiao/rxio` 并各自验证；012-web-desktop-product、admin-template 等分支 merge main 时按目录改名解冲突。
7. **graphify**：改名合并后重建知识图谱。

## 5. 验收

- 三层 grep：`rx` 令牌（小写）、`RxDB`（大小写敏感）、`rxdb`（持久化）对照 §2 豁免清单逐条核对。
- `pnpm test-all` 与第一轮基线对比无新增失败；三框架 API 对称（tri-framework-check）。
- 文档站构建 `onBrokenLinks: 'throw'` 通过；`rxio.aiao.io` 可访问、`rxdb.aiao.io` 301。
- 盲区照旧：51 个图片资产的视觉检查、改名后合入内容的二次验收、远端系统配置清单（branch protection / Dependabot / Pages / Codecov 组件历史 / R2 / Supabase 存储对象）。
