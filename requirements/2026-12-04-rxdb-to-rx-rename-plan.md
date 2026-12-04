# rxdb → rx 重命名迁移方案

> 2026-12-03 · 分支 012-web-desktop-product · 状态：待评审
>
> 决策：产品名由 rxdb 改为 rx（去掉 db、保留 rx 资产）。公开 API 保持 Rx* 前缀不变（RxDatabase / RxCollection / RxDocument / RxQuery / RxStorage 等全部不动），重命名只发生在包名、目录、nx 项目名、导入路径、文档与域名层面。

## 1. 实测结论（第 0 步已完成）

| 项                            | 实测结果                                                        | 结论                                     |
| ----------------------------- | --------------------------------------------------------------- | ---------------------------------------- |
| npm `rx`（非 scoped）         | 已被占：Reactive-Extensions `rx@4.1.0`                          | 非 scoped 名不可用，必须走 `@aiao/rx`    |
| npm `rxdb`（非 scoped）       | 已被占：上游 `rxdb@17.6.0`                                      | 同上                                     |
| npm `rx-angular`（非 scoped） | 已被占（1.1.3）                                                 | 与 RxAngular 社区项目邻接，scoped 下无碍 |
| npm `@aiao/rx`                | **空闲**                                                        | 核心包新名可用                           |
| npm `@aiao/rxdb`              | 现有发布 `0.0.28`                                               | 旧名，发版后打 deprecated                |
| GitHub `github.com/rx`        | 被占（另有账号）                                                | 不影响（仓库在 aiao-io org 下）          |
| GitHub `aiao-io/rx`           | **404，空闲**                                                   | 仓库改名目标可用（见待拍板 #1）          |
| GitHub 现状                   | monorepo = `aiao-io/rxdb`（git remote 确认）；`aiao-io/rx` 空闲 | 已拍板：一并改名为 `aiao-io/rx`          |

**规模**：`packages/` 65 个目录中 59 个带 `rxdb` 前缀；`apps/` 34 个项目中 32 个带 `rxdb` 前缀。**合计 91 个包/nx 项目改名**，另有 `aiao-vscode`、`aiao-vscode-e2e` 只改内部 imports。

文件级统计（git 索引，2026-12-04）：路径含 `rxdb` 的已跟踪文件 **10,163** 个（website 4,133 / packages 3,697 / apps 2,006 / requirements 192 / modules 96 / 其余约 40）——这些由目录 `git mv` 一次覆盖；路径不含但内容引用 `rxdb` 的另有 **1,407** 个（aiao-desktop 496 / website 444 / requirements 233 / scripts 70 / modules 42 / benchmarks 42 / .github 15 / 其余约 65）——这些需按白名单逐个替换 imports 与文案。内容含 `rxdb` 的已跟踪文件合计 9,600 个。

## 2. 映射规则

前缀 `rxdb` → `rx`，纯机械替换，无例外：

| 家族       | 旧                                                                                                                                                          | 新                                     | 数量 |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | ---- |
| 核心       | `@aiao/rxdb`                                                                                                                                                | `@aiao/rx`                             | 1    |
| 适配器     | `@aiao/rxdb-adapter-*`（electron / encrypted / http / miniprogram / pglite / sqlite / sqlite-core / sqlite-wasm / sqliteai / supabase / tauri / wa-sqlite） | `@aiao/rx-adapter-*`                   | 12   |
| Admin      | `@aiao/rxdb-admin`（-angular / -react / -vue）                                                                                                              | `@aiao/rx-admin*`                      | 4    |
| 三框架绑定 | `@aiao/rxdb-angular` / `-react` / `-vue`                                                                                                                    | `@aiao/rx-angular` / `-react` / `-vue` | 3    |
| 工具       | `@aiao/rxdb-client-generator` / `-devtools` / `-taro` / `-test`                                                                                             | `@aiao/rx-*`                           | 4    |
| i18n       | `@aiao/rxdb-i18n`（-angular / -react / -vue）                                                                                                               | `@aiao/rx-i18n*`                       | 4    |
| Model      | `@aiao/rxdb-model`（-angular / -react / -vue）                                                                                                              | `@aiao/rx-model*`                      | 4    |
| 插件       | `@aiao/rxdb-plugin-*`（board×4 / graph / history / p2p / querycache / replay×4 / search×4 / storage / sync / tree×4 / working-tree×4 / workspace）          | `@aiao/rx-plugin-*`                    | 27   |

**不动**：`@aiao/code-editor*`（4）、`@aiao/orbit`（1）、`@aiao/utils`（1）。

apps/（nx 项目名与目录）：

| 家族          | 旧                                                                                                                                   | 新                       | 数量 |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------ | ---- |
| 演示 app      | `dev-rxdb-*`（angular / board / electron / http / http-server / miniprogram 系 / p2p / react / supabase / tauri / vue，含全部 -e2e） | `dev-rx-*`               | 24   |
| Admin 模板    | `rxdb-admin-template-*`（三框架 + e2e）                                                                                              | `rx-admin-template-*`    | 6    |
| DevTools 扩展 | `rxdb-devtools-extension`（-e2e）                                                                                                    | `rx-devtools-extension*` | 2    |
| 不动          | `aiao-vscode`、`aiao-vscode-e2e`                                                                                                     | 仅改内部 imports         | 2    |

**API 不动**：Rx 前缀的类名、方法、导出保持原样——这是选 rx 的最大收益，否则换成任何其他名字都要面对"产品改名 + 全 API 改名"双重成本。

## 3. 替换方法（关键防坑）

1. **白名单脚本化替换，禁止裸全局 `s/rxdb/rx/`**。`rx` 是高频子串（`rxjs`、残留 `rxdb`、regex），裸替换误伤面大。做法：从目录列举生成 old→new 映射 → `git mv` 目录 → 对每个包按**最长名优先**（`rxdb-plugin-working-tree-angular` 先于 `rxdb`）逐条替换。
2. **替换边界**：只替换包名 / 导入路径 / nx 项目名 / 文档链接中的 `rxdb` 字面量；`RxDatabase` 等 API 标识符不替换（它们本来就是 Rx 开头）。
3. **package.json 注意双 name 字段**：实测 `packages/rxdb-adapter-electron/package.json` 顶层是 `"name": "@aiao/…"`，第 66 行还有一个嵌套的 `"name": "rxdb-adapter-electron"`。替换脚本对 package.json 按"文件内所有 rxdb 字面量统一替换"处理，不要只改顶层。
4. **其余需覆盖的字段**：`homepage`（rxdb.aiao.io）、`bugs.url` / `repository.url`（aiao-io/rxdb → aiao-io/rx，已拍板）、`keywords`、`peerDependencies`、tsconfig `paths`、nx `project.json` 的 name 与 targets、CI workflow 名、README 徽章。
5. **每步小提交 + 验证门禁**（见 §4），不做一次大提交。一个功能一个 PR。

## 4. 分阶段执行

### 阶段 0：预备

- [ ] 独立分支推进（不与当前分支的 overlay 工作混叠），走 PR 合并（main 受保护，必过 ci/gate）
- [x] 拍板完成（2026-12-04，见 §6）
- [ ] 跑一次 `pnpm test-all` 记录基线（已知旧失败单独留档，验收时对比）
- [x] 上游已拍板冻结 merge、正式分线：阶段 0 做最后一次 origin/main 大同步，之后上游只按需 cherry-pick

### 阶段 A：packages/ 重命名（依赖顺序，每族一提交一门禁）

1. 核心 `rxdb` → `rx`
2. 基础包：`rxdb-test`、`rxdb-model*`、`rxdb-client-generator`
3. 三框架绑定：`rxdb-angular` / `rxdb-react` / `rxdb-vue`
4. 适配器全族（12 个）
5. 插件全族（27 个）、`rxdb-admin*`、`rxdb-i18n*`、`rxdb-devtools`、`rxdb-taro`

每族门禁：

- `nx lint + test`（worktree 内先 `export NX_WORKSPACE_ROOT_PATH="$PWD" NX_DAEMON=false`）
- 改核心导出后 **api-baseline 测试首跑失败属正常**（基线 diff 随提交更新）
- **dist 依赖链**：rxdb-model-vue 单测吃 model 的 dist、board 绑定吃核心 dist、后端测试从 dist 取共享套件——改完核心先 `build` 再用 `--skip-nx-cache` 带依赖跑下游
- 三框架族完成后跑 `tri-framework-check`

### 阶段 B：apps/ 与 nx 项目名

- 32 个项目目录、project.json name、e2e 目标、imports
- `aiao-vscode` / `aiao-vscode-e2e` 只改 imports
- 门禁：`nx affected lint test build`

### 阶段 C：仓库级收尾

- requirements/ 需求文档（含历史文档术语全量替换，纯措辞不改语义）、scripts/audit、CI workflows、README、CLAUDE.md / AGENTS.md
- 数字生成物重算：`requirements --update`、`package-graph --update`（三份生成物一起提交）
- `graphify update .`

### 阶段 D：文档站点与域名

- website/ 引用与 api-docs 生成物（先跑 website:api-docs；check-doc-code 扫的是生成物）
- 域名 `rxdb.aiao.io` → `rx.aiao.io`（DNS + 部署 + 旧域名 301 长期保留）
- 所有包 `homepage` / `bugs` / `repository` 字段更新

### 阶段 E：发布切换

- `@aiao/rx` 全系首发（npm 发布需浏览器 2FA，走用户终端的可重跑脚本；核对完整 packument shasum）
- 旧 `@aiao/rxdb` 全系打 deprecation，文案指向新名（时点待拍板 #3）
- 发版后必须打 `v<版本>` tag（规范）
- 下游产品（aiao-desktop、aiao-model-design、aiao-pool、admin 等）升级到 `@aiao/rx` 并各自验证

### 阶段 F：验收（§7）

## 5. 风险与已知坑

1. **上游同步**：已拍板冻结 merge、正式分线——阶段 0 做最后一次 origin/main 大同步，此后上游只按需 cherry-pick 关键修复，重命名冲突成本不再存在。
2. **rx 子串噪声**：全局 grep "rx" 永远淹没在 rxjs 里，替换必须走白名单脚本。
3. **dist 依赖链**：改核心/套件后必须 `--skip-nx-cache` 带依赖跑，model → 绑定 → 后端测试逐层先 build。
4. **api-baseline 自更新**：首跑红是正常现象，基线 diff 随提交。
5. **版本号策略**：已发布 `@aiao/rxdb@0.0.28`；源码 schema 8 尚未发布（已发布 7，下一版按 7→8 迁移发布）。首发版本与 schema 8 是否合并见待拍板 #2。
6. **nx 缓存键含 env**：worktree 内 nx 命令记得设 `NX_WORKSPACE_ROOT_PATH`、`NX_DAEMON=false`。
7. **npm 发布 2FA** 与发布核对流程照旧。
8. **旧包废弃与下游锁定**：下游产品锁在 `@aiao/rxdb` 的依赖不会自动迁移，需逐一升级（阶段 E 末尾）。
9. **文档生成物**：api-docs / package-graph 是生成物，直接手改会被重算覆盖，必须走 `--update` 流程。

## 6. 拍板记录（2026-12-04）

1. **GitHub 仓库名**：一并改名为 `aiao-io/rx`（已实测空闲；GitHub 自动 301 旧链接；`bugs` / `repository` 字段同步更新）
2. **首发版本号**：`@aiao/rx@0.0.29`，只含改名；schema 7→8 迁移随后单独发 1.0.0
3. **旧包 deprecation**：新包发布验证后立即打，文案指向 `@aiao/rx`
4. **旧域名**：rxdb.aiao.io → rx.aiao.io，301 **长期保留**
5. **历史文档**：requirements/ 历史 rxdb 措辞**全部替换**（纯术语替换不改语义；git 历史保留原始措辞）
6. **品牌写法**：对外统一全小写 `rx`；API 类名 Rx* 不动
7. **上游同步**：冻结 merge、正式分线；最后一次大同步在阶段 0 完成

## 7. 验收标准

- [ ] `pnpm test-all` 全绿（与基线对比，无新增失败）
- [ ] 三框架 API 对称（tri-framework-check）
- [ ] 已跟踪文件中 `git grep rxdb` 为空（历史文档已全部替换；仅保留打 deprecated 所需的旧包名清单）
- [ ] `@aiao/rx` 全系发布成功；`@aiao/rxdb` 全系 deprecated 且提示指向新名；打了 v 标签
- [ ] 文档站 rx.aiao.io 可访问，旧域名 301
- [ ] 下游产品（desktop / model-design 等）升级后 e2e 通过
- [ ] graphify 知识图谱已重建
