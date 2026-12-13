# main 分支最近两天提交评审

## 范围

- 项目：`aiao-io/rxdb`
- 时间窗口：2026-12-12 至 2026-12-13
- 评审快照：`f291a9f5978706ad18a54c3488e35c8df93b8057`
- 基线：`main` / `04f53175653a98918b585e2093b3fa13c2744880`
- 评审范围：`range=branch`
- 评审视图：`commit`
- 首父提交：7 个
- 当前分支：`codex/review-main-2d-20261213`
- Draft PR：[ #275 ](https://github.com/aiao-io/rxdb/pull/275)

## 提交清单

1. `4dbee51b` `feat(aiao): desktop 产品基础版 (#202)`
2. `d8586c76` `docs(aiao): 服务端公共包 epic-018 与五条用户故事 (#268)`
3. `d6657058` `feat(aiao): 领域公共包与 aiao-bom 工程数据工作台 (#129)`
4. `bd5b2a67` `feat(aiao): 支持逐条维护媒体能力、MiniMax 配音与转写，完善同步恢复 (#269)`
5. `ad554f3b` `chore(aiao): CI 改用 Nx 任务级 affected，只跑输入被触达的任务 (#270)`
6. `6a45bf46` `feat(rxdb): admin template (#228)`
7. `f291a9f5` `fix(aiao): 线上 Worker 拒绝开发环境密钥，补 Trigger.dev Cloud 部署说明 (#271)`

## 当前完成度

覆盖登记来自 `scripts/ai-review/ai-review.mjs status`，没有手动编辑覆盖状态文件。

- 必审单元：6996
- 已覆盖：292
- 尚未覆盖：6704
- 尚未覆盖代码行：1357241
- 被工具排除：379 个二进制文件
- 全范围 `complete`：`false`

已覆盖表示实际阅读并核对了冻结快照中的源码、配置或测试文件。`domain` 与 `rxdb-plugin-working-tree` 已完成本轮清单，其他项目按表格和剩余清单持续补审。未覆盖单元没有被标记为通过，也没有使用空的 `findings: []` 代替阅读。

## 已登记问题

### P1

- [RV-01a27116803f7977bc96eec5e89957b5](aiao-model-design-web/RV-01a27116803f7977bc96eec5e89957b5-ai-output-marked-applied-after-write-failure.md)
  - 项目：`aiao-model-design-web`
  - AI 工具输出写入失败后仍被记录为已应用，恢复会话时跳过该输出，模型变更可能永久丢失。
- [RV-01a2711b6e2d733296e4a1800a6f081f](aiao-model-design-web/RV-01a2711b6e2d733296e4a1800a6f081f-ai-branch-cross-model-write.md)
  - 项目：`aiao-model-design-web`
  - 未决 AI 分支没有绑定 `modelDesignId`，模型 A 的未决分支可以被模型 B 复用，跨模型操作会一起合并。

### P2

- [RV-01a2708816dd7fd0888a775fbe7e397c](aiao-media-api/RV-01a2708816dd7fd0888a775fbe7e397c-media-input-retention.md)
  - 项目：`aiao-media-api`
  - 上传成功但没有 relay 任务时，临时 WAV 对象没有自动回收机制，过期引用不会删除 R2 对象。
- [RV-01a270b2634d7805b747d67e7a5229cf](aiao-media-api/RV-01a270b2634d7805b747d67e7a5229cf-minimax-path-trailing-slash.md)
  - 项目：`aiao-media-api`
  - MiniMax 配置允许尾斜杠路径，但 native 协议判断不兼容，TTS 与 ASR 请求可能走错误协议。

四条记录均已关联 Draft PR #275。

## 分项目和包进度

表中 `已覆盖 / 必审` 是冻结快照下的单元数量。`完成` 只在该项目没有剩余必审单元时为 `是`。

| 项目或包 | 已覆盖 / 必审 | 剩余 | 完成 | 评审结论 |
| --- | ---: | ---: | :---: | --- |
| `aiao-media-api` | 77 / 77 | 0 | 是 | 已完成源码与测试核对，登记 2 个 P2 |
| `aiao-media-supabase-functions` | 7 / 7 | 0 | 是 | 已完成源码与测试核对 |
| `aiao-media-admin` | 4 / 60 | 56 | 否 | 已核对数据库隔离、配置库建库、分支展示核心 |
| `aiao-media` | 1 / 174 | 173 | 否 | 已核对 relay 任务客户端，Web 应用主体待补 |
| `domain`（`@aiao-media/domain`） | 14 / 14 | 0 | 是 | 已完成领域实体、同步计划、指纹契约和测试文件核对 |
| `aiao-model-design-api` | 16 / 16 | 0 | 是 | 已完成 API 源码与测试核对 |
| `aiao-model-design-web` | 8 / 227 | 219 | 否 | 已核对 AI 会话、分支、写入、守卫与设计器入口，登记 2 个 P1 |
| `aiao-model-design-agent` | 0 / 36 | 36 | 否 | 尚未覆盖 |
| `aiao-model-design-model-ops` | 0 / 22 | 22 | 否 | 尚未覆盖 |
| `aiao-model-design-web-e2e` | 0 / 3 | 3 | 否 | 尚未覆盖 |
| `rxdb-plugin-bom` | 7 / 200 | 193 | 否 | 已核对插件安装、DDL 指纹、可达系统、BOM 视图状态 |
| `bom-workspace` | 4 / 94 | 90 | 否 | 已核对数据库接线、迁移页面、URL 状态同步 |
| `aiao-bom` | 8 / 230 | 222 | 否 | 已核对草稿、版本、快照、查询索引与场景批处理核心 |
| `rxdb` | 0 / 75 | 75 | 否 | 尚未覆盖 |
| `rxdb-model` | 0 / 56 | 56 | 否 | 尚未覆盖 |
| `rxdb-plugin-working-tree` | 88 / 88 | 0 | 是 | 已完成源码、测试、公开入口、交换子路径、构建配置与 README 核对，未发现新增问题 |
| `rxdb-admin-template` | 0 / 323 | 323 | 否 | 尚未覆盖 |
| `aiao-desktop` | 0 / 1096 | 1096 | 否 | 尚未覆盖 |
| `aiao-desktop-web` | 0 / 1071 | 1071 | 否 | 尚未覆盖 |
| `aiao-desktop-gateway` | 18 / 18 | 0 | 是 | 已完成源码与测试核对 |
| `api-contracts` | 40 / 40 | 0 | 是 | 已完成源码与测试核对 |

## 其余受影响项目

下列项目仍有必审单元，当前没有登记本轮覆盖。数量以冻结快照状态为准。

- `@aiao/source` 550
- `admin-collaboration` 598
- `aiao-bom-e2e` 22
- `aiao-desktop-e2e` 171
- `aiao-desktop-tauri` 73
- `aiao-media-desktop` 30
- `aiao-media-e2e` 59
- `aiao-vscode` 316
- `aiao-vscode-e2e` 7
- `benchmarks` 33
- `code-editor-react` 1
- `dev-rxdb-angular` 13
- `dev-rxdb-angular-e2e` 12
- `dev-rxdb-electron` 1
- `dev-rxdb-electron-e2e` 1
- `dev-rxdb-miniprogram` 1
- `dev-rxdb-p2p` 9
- `dev-rxdb-react` 12
- `dev-rxdb-react-e2e` 12
- `dev-rxdb-supabase` 8
- `dev-rxdb-tauri` 4
- `dev-rxdb-vue` 12
- `dev-rxdb-vue-e2e` 12
- `e2e-parity` 2
- `orbit` 16
- `rxdb-adapter-electron` 7
- `rxdb-adapter-pglite` 28
- `rxdb-adapter-sqlite` 3
- `rxdb-adapter-sqlite-core` 34
- `rxdb-adapter-sqlite-wasm` 27
- `rxdb-adapter-sqliteai` 3
- `rxdb-adapter-supabase` 28
- `rxdb-adapter-tauri` 3
- `rxdb-adapter-wa-sqlite` 3
- `rxdb-admin` 44
- `rxdb-admin-angular` 45
- `rxdb-admin-react` 27
- `rxdb-admin-template-angular` 134
- `rxdb-admin-template-angular-e2e` 5
- `rxdb-admin-template-fullstack-e2e` 1
- `rxdb-admin-template-react` 151
- `rxdb-admin-template-react-e2e` 15
- `rxdb-admin-template-vue` 131
- `rxdb-admin-template-vue-e2e` 5
- `rxdb-admin-vue` 45
- `rxdb-angular` 2
- `rxdb-client-generator` 1
- `rxdb-devtools` 1
- `rxdb-devtools-extension` 3
- `rxdb-devtools-extension-e2e` 1
- `rxdb-model-angular` 48
- `rxdb-model-react` 51
- `rxdb-model-vue` 49
- `rxdb-plugin-board` 2
- `rxdb-plugin-board-angular` 2
- `rxdb-plugin-board-react` 1
- `rxdb-plugin-board-vue` 1
- `rxdb-plugin-bom-angular` 17
- `rxdb-plugin-bom-react` 14
- `rxdb-plugin-bom-vue` 18
- `rxdb-plugin-history` 13
- `rxdb-plugin-querycache` 1
- `rxdb-plugin-replay` 5
- `rxdb-plugin-replay-angular` 1
- `rxdb-plugin-search` 2
- `rxdb-plugin-storage` 2
- `rxdb-plugin-sync` 4
- `rxdb-plugin-working-tree-angular` 3
- `rxdb-plugin-working-tree-react` 4
- `rxdb-plugin-working-tree-vue` 3
- `rxdb-test` 3
- `utils` 2
- `website` 35

## 验证

已通过的关键命令如下。

```text
pnpm audit:requirements
pnpm nx run aiao-model-design-api:test --output-style=static
pnpm nx run aiao-model-design-web:test --output-style=static
pnpm nx run aiao-media-api:script-test --output-style=static
pnpm nx run aiao-media-api:platform-relay-test --output-style=static
pnpm nx run aiao-media-api:node-test --output-style=static
pnpm nx run aiao-media-api:backend-rxdb-test --output-style=static
pnpm nx run aiao-media-api:pgmq-drill --output-style=static
pnpm nx run aiao-media-supabase-functions:test --output-style=static
pnpm nx run rxdb-plugin-bom:test --output-style=static
pnpm nx run rxdb-plugin-bom:lint --output-style=static
pnpm nx run rxdb-plugin-bom:typecheck --output-style=static
pnpm nx run rxdb-model:test --output-style=static
pnpm nx run rxdb-model:lint --output-style=static
pnpm nx run rxdb-model:typecheck --output-style=static
pnpm nx run rxdb:test --output-style=static
pnpm nx run rxdb:lint --output-style=static
pnpm nx run rxdb:typecheck --output-style=static
pnpm nx run bom-workspace:test --output-style=static
pnpm nx run bom-workspace:lint --output-style=static
pnpm nx run bom-workspace:typecheck --output-style=static
pnpm nx run aiao-bom:test --output-style=static
pnpm nx run aiao-bom:requirements-test --output-style=static
pnpm nx run aiao-bom:lint --output-style=static
pnpm nx run aiao-bom:typecheck --output-style=static
pnpm nx run rxdb-plugin-working-tree:test --output-style=static
pnpm nx run rxdb-plugin-working-tree:lint --output-style=static
pnpm nx run rxdb-plugin-working-tree:typecheck --output-style=static
pnpm nx run rxdb:build --output-style=static
pnpm nx run bom-workspace:build --output-style=static
```

工作树包测试结果。

- `rxdb-plugin-working-tree:test`：94 个测试文件通过，1585/1585 测试通过，语句覆盖率 95.88%、分支覆盖率 90.47%、函数覆盖率 97.49%、行覆盖率 97.00%
- Nx 将该任务标记为 flaky，但任务本身已通过，当前没有把并发标记当成业务失败

本轮模型设计测试结果。

- `aiao-model-design-api` 2 个测试文件，80/80 通过
- `aiao-model-design-web` 67 个测试文件，701/701 通过
- Web 覆盖率为语句 87.96%、分支 82.42%、函数 84.01%、行 89.66%
- API 覆盖率为语句 100%、分支 97.53%、函数 100%、行 100%

## 限制和后续

- 评审基于冻结快照 `f291a9f5978706ad18a54c3488e35c8df93b8057`。GitHub fetch 曾出现 HTTP/2 framing error，后续继续使用该快照，避免把远端变动混入当前结论。
- PGMQ 当前是默认关闭的 PoC，没有接入生产 `local-first-worker.ts`，本轮没有把它登记为生产缺陷。
- 范围外线索：`packages/rxdb-plugin-working-tree/src/working-tree/raw-write-judgment.ts` 中的 `words.includes('set_config')` 在基线与冻结快照之间没有变化，未作为本轮问题登记。
- 本分支没有修改业务代码，只新增评审记录、覆盖登记和评审报告。
- Draft PR 保持草稿状态，评审覆盖与问题记录会继续追加。
