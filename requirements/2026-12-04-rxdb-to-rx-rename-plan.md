# rxdb → rx 重命名迁移方案

> 2026-12-04 · 分支 rx-rename · 状态：执行中（阶段 0）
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

**补漏（目录级）**：`modules/rxdb-devtools-panel` → `modules/rx-devtools-panel`——内部共享模块目录，此前 91 目标清单未含 modules/，目录级改名目标实为 **92 个**。

**API 不动**：Rx 前缀的类名、方法、导出保持原样——这是选 rx 的最大收益，否则换成任何其他名字都要面对"产品改名 + 全 API 改名"双重成本。

## 3. 替换方法（关键防坑）

1. **白名单脚本化替换，禁止裸全局 `s/rxdb/rx/`**。`rx` 是高频子串（`rxjs`、残留 `rxdb`、regex），裸替换误伤面大。做法：从目录列举生成 old→new 映射 → `git mv` 目录 → 对每个包按**最长名优先**（`rxdb-plugin-working-tree-angular` 先于 `rxdb`）逐条替换。
2. **替换边界**：只替换包名 / 导入路径 / nx 项目名 / 文档链接中的 `rxdb` 字面量；`RxDatabase` 等 API 标识符不替换（它们本来就是 Rx 开头）。**持久化标识符一律不改**：`rxdb_migration` 系统表名、数据库名、storage 命名空间等写入磁盘的常量保持原值，否则存量库数据不可达、迁移记录被隐藏；它们列入验收 grep 的豁免清单（§7）。
3. **package.json 注意双 name 字段**：实测 `packages/rxdb-adapter-electron/package.json` 顶层是 `"name": "@aiao/…"`，第 66 行还有一个嵌套的 `"name": "rxdb-adapter-electron"`。替换脚本对 package.json 按"文件内所有 rxdb 字面量统一替换"处理，不要只改顶层。
4. **其余需覆盖的字段**：`homepage`（rxdb.aiao.io）、`bugs.url` / `repository.url`（aiao-io/rxdb → aiao-io/rx，已拍板）、`keywords`、`peerDependencies`、tsconfig `paths`、nx `project.json` 的 name 与 targets、根 `nx.json`（插件 exclude 的 `apps/dev-rxdb-*/**` 路径）、`.github/dependabot.yml` 目录、`scripts/commit-lint.mjs` / `scripts/commitizen.mjs` 的允许 scope 白名单、Electron appId（`com.aiao.dev-rxdb-electron`，electron-builder.json 与 .dir.json 两处）与 productName、Tauri identifier（`io.aiao.dev-rxdb-tauri`）与 productName、CI workflow 名、README 徽章。
5. **每步小提交 + 验证门禁**（见 §4），不做一次大提交。一个功能一个 PR。

## 4. 分阶段执行

### 阶段 0：预备

- [x] 独立分支推进：`rx-rename` 分支与 worktree（基于 origin/main 21fb4dff4），走 PR 合并（main 受保护，必过 ci/gate）
- [ ] 拍板收尾：§6 中 #2 / #8 / #9 待重拍，对应阶段执行前必须定
- [x] 基线（2026-12-04 起跑）：`test-all` 是 affected 型（`--base=main`），改名前基线须用 `nx run-many -t lint typecheck test test-memory test-browser build audit-lazy-backend --all` 全量跑；e2e 留给 CI；已知旧失败单独留档，验收时对比
- [x] 上游已拍板冻结 merge、正式分线：阶段 0 做最后一次 origin/main 大同步，之后上游只按需 cherry-pick
- [x] 已实测盘点 7 支未合并 remote 分支（下方分支处置表）；执行窗口与 merge 顺序待拍板 #9 拍定
- [x] 已打基线 tag `rx-rename-base`（指向 21fb4dff4）并推送 origin，任何阶段可整体回退

**分支处置（实测清单 2026-12-04）**：改名合并进 main 后，所有未合并分支再合 main 都会撞上目录改名冲突，处置须提前定。squash-merge 已合 PR 的残留分支不在列（git 视角「未合并」，但内容已在 main 历史里）。实测 origin 未合并分支：

| 分支                               | behind\|ahead | 性质                                                    | 处置建议                                                                                                                                |
| ---------------------------------- | ------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `rx-rename-plan`                   | 0\|4          | 本方案 PR #254                                          | 改名开工前先合入 main                                                                                                                   |
| `012-web-desktop-product`          | 1\|325        | 产品线 PR #202（本机 worktree 另有 overlay 未提交工作） | 窗口期冻结；改名合 main 后 `git merge main` 一次解决冲突（aiao-desktop 自身不改名，冲突集中在共享 manifest / pnpm-lock / requirements） |
| `admin-template`                   | 1\|243        | 统一工作台实现（另一会话推进中）                        | 优先在改名开工前合入 main；否则冻结到改名完成再 merge（admin-template 目录整体改名，后合冲突面最大）                                    |
| `claude/bom-related-work-77235b`   | 1\|200        | BOM 相关（疑似 PR #129 合并后遗留）                     | 先核实是否已被 PR #129 取代；是则归档删除，否则按 admin 同窗口处置                                                                      |
| `codex/aiao-media-incubation`      | 1\|339        | aiao-media 孵化                                         | 窗口期冻结；改名后 merge main（aiao-media 自身不改名，冲突集中在共享 manifest 与 pnpm-lock）                                            |
| `peng/003-media-capability-editor` | 3\|355        | media 能力编辑器                                        | 随 incubation 同窗口收敛；需与分支作者协调                                                                                              |
| `peng/media-admin-style-hotfix`    | 12\|266       | admin 样式热修                                          | 热修小步快合（先于改名合 main）；或随 admin-template 窗口处置                                                                           |

本地未推送分支（`chore/graphify-skill`、`claude/remote-coding-ui-3f5c38`、`docs/rxdb-package-name-notice`、`push-tmp`）只影响本机，改名后各自 rebase 即可，不列入处置表。

### 阶段 A：packages/ 重命名（依赖顺序，每族一提交一门禁）

1. 核心 `rxdb` → `rx`
2. 基础包：`rxdb-test`、`rxdb-model*`、`rxdb-client-generator`
3. 三框架绑定：`rxdb-angular` / `rxdb-react` / `rxdb-vue`
4. 适配器全族（12 个）
5. 插件全族（27 个）、`rxdb-admin*`、`rxdb-i18n*`、`rxdb-devtools`、`rxdb-taro`

每族门禁：

- **manifest 与 workspace 引用同提交更新**：核心包改名时，依赖方的 `workspace:^` 引用与 manifest 必须在同一提交里改完，否则 pnpm 解析不到 `@aiao/rxdb`，装依赖和各验证门禁直接失败
- **pnpm-lock.yaml 同步重生成**并随提交（CI 用 `--frozen-lockfile`，锁文件滞后会直接拦 PR）
- `nx lint + test`（worktree 内先 `export NX_WORKSPACE_ROOT_PATH="$PWD" NX_DAEMON=false`）
- **api-baseline 不变式**：导出集不变是硬约束——基线只允许包名映射类变化；若 diff 里出现实际导出增删，必须显式 review 并补迁移说明，不得默认更新基线吞掉（防「改名顺手删了导出还全绿」）
- **dist 依赖链**：rxdb-model-vue 单测吃 model 的 dist、board 绑定吃核心 dist、后端测试从 dist 取共享套件——改完核心先 `build` 再用 `--skip-nx-cache` 带依赖跑下游
- 三框架族完成后跑 `tri-framework-check`

### 阶段 B：apps/ 与 nx 项目名

- 32 个项目目录、project.json name、e2e 目标、imports
- `aiao-vscode` / `aiao-vscode-e2e` 只改 imports
- 门禁：`nx affected lint test build`

### 阶段 C：仓库级收尾

- requirements/ 需求文档（含历史文档术语全量替换，纯措辞不改语义）、CHANGELOG.md（历史条目术语替换）、scripts/ 全量（62 个 .mjs 含引用：audit、commit-lint 与 commitizen 的 scope 白名单、check-externals、check-doc-code、release 脚本等）、.github/ 全量（workflows、actions、prompts、skills、ISSUE_TEMPLATE、copilot-instructions、dependabot）、docker/、benchmarks/、README、CLAUDE.md / AGENTS.md
- **release 脚本硬编码路径**：`scripts/release-preflight.mjs` 的 `RXDB_PACKAGE`（`packages/rxdb/package.json`）与 `scripts/check-migration-release-gate.mjs` 的 `SYSTEM_SCHEMA_VERSION_SOURCE` / `CHANGE_CODEC_VERSION_SOURCE` / RxDB.ts 路径同步更新，否则 release 校验在改名后读不到文件
- **api-baseline 文件名级改名**：`requirements/api-baseline/rxdb*.json` 这类文件名含 rxdb 的文件一并纳入改名清单，旧文件删除/改名后再跑基线计数审计
- 数字生成物重算：`requirements --update`、`package-graph --update`（三份生成物一起提交）。package-graph 注意：v0.0.28 的旧名发布条目先保留为 retired 注册，等 release 字段切到含新名的 tag 后再退役，否则 `--update` 会因已发布旧包未注册而失败
- `graphify update .`

### 阶段 D：文档站点与域名

- website/ 引用与 api-docs 生成物（先跑 website:api-docs；check-doc-code 扫的是生成物；i18n 语言树按 Docusaurus 规则重建，注意 relink/flatten 坑）
- **Cloudflare Pages 项目**：部署脚本 `--project-name=rxdb`（website.yml / website-preview-cleanup.yml，pr-*.rxdb.pages.dev）→ 新建 `rx` 项目并在面板绑定域名，旧项目保留至切换稳定后归档
- 域名 `rxdb.aiao.io` → `rx.aiao.io`（DNS + 部署 + 旧域名 301 长期保留）
- 所有包 `homepage` / `bugs` / `repository` 字段更新

### 阶段 E：发布切换

- `@aiao/rx` 全系首发（npm 发布需浏览器 2FA，走用户终端的可重跑脚本；核对完整 packument shasum）
- 旧 `@aiao/rxdb` 全系打 deprecation，文案指向新名（时点已拍板：发布验证后立即打，见 §6-3）
- 发版后必须打 `v<版本>` tag（规范）
- 下游产品（aiao-desktop、aiao-model-design、aiao-pool、admin 等）升级到 `@aiao/rx` 并各自验证

### 阶段 F：验收（§7）

## 5. 风险与已知坑

1. **上游同步**：已拍板冻结 merge、正式分线——阶段 0 做最后一次 origin/main 大同步，此后上游只按需 cherry-pick 关键修复，重命名冲突成本不再存在。
2. **rx 子串噪声**：全局 grep "rx" 永远淹没在 rxjs 里，替换必须走白名单脚本。
3. **dist 依赖链**：改核心/套件后必须 `--skip-nx-cache` 带依赖跑，model → 绑定 → 后端测试逐层先 build。
4. **api-baseline 自更新**：首跑红是正常现象，基线 diff 随提交。
5. **版本号策略与 release 门禁**：已发布 `@aiao/rxdb@0.0.28`（schema 7）；源码 schema 已到 **9**（8→9 来自 livestore 加列）。`check-migration-release-gate` 的 `collectPreviousReleaseErrors` 会拒绝非迁移发布在 schema 常量变化时的候选——「0.0.29 只含改名」的 normal 发布过不了 preflight，必须声明 kind=migration 并带 bridge.tag。因此拍板 #2 需按此约束重拍：改名首发要么与 7→9 迁移发布合并，要么先由执行者调整 gate（不推荐回退 schema 常量）。
6. **nx 缓存键含 env**：worktree 内 nx 命令记得设 `NX_WORKSPACE_ROOT_PATH`、`NX_DAEMON=false`。
7. **npm 发布 2FA** 与发布核对流程照旧。
8. **旧包废弃与下游锁定**：下游产品锁在 `@aiao/rxdb` 的依赖不会自动迁移，需逐一升级（阶段 E 末尾）。
9. **文档生成物**：api-docs / package-graph 是生成物，直接手改会被重算覆盖，必须走 `--update` 流程。
10. **未合并分支撞改名冲突**：改名合 main 后，任何未合并分支再合 main 都要处理目录改名冲突；7 支已实测盘点（§4 分支处置表），执行前按表冻结与排序，遗漏一支就是一次大规模手工合并。

## 6. 拍板记录（2026-12-04，北京时间；review 时间戳为 UTC，相差 8 小时）

1. **GitHub 仓库名**：一并改名为 `aiao-io/rx`（已实测空闲；GitHub 自动 301 旧链接；`bugs` / `repository` 字段同步更新）
2. **首发版本号**：`@aiao/rx@0.0.29`，只含改名；schema 7→8 迁移随后单独发 1.0.0 ⚠️ **待重拍**：review 指出源码 schema 已是 9（非 8），且非迁移发布会被 release 门禁拒绝（见 §5-5）——「只含改名」与门禁冲突，需重定为「改名 + 迁移合并发布」或调整门禁
3. **旧包 deprecation**：新包发布验证后立即打，文案指向 `@aiao/rx`
4. **旧域名**：rxdb.aiao.io → rx.aiao.io，301 **长期保留**
5. **历史文档**：requirements/ 历史 rxdb 措辞**全部替换**（纯术语替换不改语义；git 历史保留原始措辞）
6. **品牌写法**：对外统一全小写 `rx`；API 类名 Rx* 不动
7. **上游同步**：冻结 merge、正式分线；最后一次大同步在阶段 0 完成
8. **改名分支基线与双线收敛（新增，待拍板）**：改名分支从哪条线切出——main（发布线）还是 012-web-desktop-product（产品线，领先 main 325 个提交，2026-12-04 实测）？规模统计采集自产品分支，而发布与仓库改名拍板落在 main 线。建议：改名在 main 线推进（发布线干净、无在途产品工作），完成后产品分支一次性合并解决改名冲突；或反之。执行前必须定。
9. **未合并分支处置（新增，待拍板）**：实测 7 支未合并 remote 分支（清单与逐支处置见 §4 阶段 0 分支处置表）。原则：改名窗口期冻结各分支开发；`rx-rename-plan` 与 `admin-template` 优先在改名开工前合入 main；其余分支待改名合 main 后逐一 `git merge main` 解决冲突（后合冲突面与分支触及改名路径成正比）。`peng/*` 分支需与作者协调窗口。

## 7. 验收标准

- [ ] `pnpm test-all` 全绿（与基线对比，无新增失败）
- [ ] 三框架 API 对称（tri-framework-check）
- [ ] 已跟踪文件中 `git grep rxdb` 只命中豁免清单：本计划文档自身、持久化标识符常量（`rxdb_migration` 等）、打 deprecated 所需的旧包名清单；豁免项执行后逐条复核
- [ ] `@aiao/rx` 全系发布成功；`@aiao/rxdb` 全系 deprecated 且提示指向新名；打了 v 标签
- [ ] 文档站 rx.aiao.io 可访问，旧域名 301
- [ ] 下游产品（desktop / model-design 等）升级后 e2e 通过
- [ ] graphify 知识图谱已重建
