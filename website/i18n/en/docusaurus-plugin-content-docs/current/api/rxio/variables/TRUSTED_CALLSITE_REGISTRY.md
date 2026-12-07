# TRUSTED_CALLSITE_REGISTRY

```ts
const TRUSTED_CALLSITE_REGISTRY: readonly TrustedCallsite[];
```

Defined in: [rxio/src/trusted-write/trusted-write-intent.ts:171](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/trusted-write/trusted-write-intent.ts#L171)

与真实代码核对过的 14 行受信调用点（整表核对日期 2026-09-16）

## Remarks

顺序与 epic-006「受信调用点登记表」的表格逐行一致，便于漂移扫描双向比对。

2026-09-16 这次核对是跟着 US-025 抽包做的：9 处声明整体从核心 `version/` 搬进了
history / sync 两个插件，键（文件基名 + 符号 + 意图）一个没变，`verifiedAtLine` 九行全变了。

2026-09-24 只刷新了 #7 / #8 两行：`pull-batch.ts` 与 `pull-repository.ts` 抽出了共用的
`pull-round.ts`（拆分自推变更、回填 `remoteId`），两处声明各自上移。**其余七行没有重新核对**，
表头那个日期仍然只为 2026-09-16 那次整表核对背书——把日期一起改掉，等于替另外七行做了没做过的担保。

2026-09-25 新增 #10：评审发现 metadata-only 接管路径的物化屏障没有自报意图，挂载点 1 按 `crud`
把整份快照记成一批未提交变更（真实后端回归在 `capture.suite.ts` 的 switchBranch 挂载点一节）。
同样只核对了新增的这一行，表头日期照旧。

2026-09-26 重写 #10、新增 #11：接管路径不再自己开事务切 active，而是发起一次 `adapter.switchBranch()`
把屏障放进 `prepare`（物化与切 active 同一个事务）。#10 因此换成那次 `switchBranch` 的声明
（符号 `switchWithMaterialization`），屏障里落投影的每一批 `executor.mergeChanges` 另占 #11
（符号 `applyMaterializedActions`）。只核对了这两行，表头日期照旧。

2026-10-05 新增 #12（US-218 阶段 B）：推送回执里被远端拒绝的实体，要在同一个事务里把本地业务行
对齐到远端现状（远端有行就覆盖，远端无行就删除），走的是 `executor.mergeChanges(…, true)`。
同样只核对了新增的这一行，表头日期照旧。

2026-11-21 新增 #13 / #14：分桶拉取的实体应用与过期分桶清理分别在 `bucketed-pull.ts` 与
`bucketed-scope-cleanup.ts` 内调用 `executor.mergeChanges(…, true)`，登记实际发起写入的函数。

2026-11-24 只刷新了 #8：`pullSingleRepository` 开头加了分桶拉取的短路（分桶仓库改走 #13），
同文件又抽出了 `resolveConfiguredFilter`，声明累计下移 56 行、超出容差。调用点本身没变——
仍是同一个函数里的 `executor.mergeChanges(…, true)`。只核对了这一行，表头日期照旧。

2026-11-27 刷新了 #1 / #3 / #7 / #8 / #12 / #13 / #14 的行号：#13 / #14 跟着分区清理的引用检查
（被本地行引用的行留下）下移，其余五行此前已累计漂出容差。调用点与键都没变，只核对了这七行，表头日期照旧。

2026-11-27 晚（分支深度评审之后）又刷新了 #2 / #4 / #8 / #9 / #10 / #11：都还在容差之内，但与 epic-006 那张表
一起停在了旧行号上，#4 是本分支改 `undo-redo-apply.ts` 带的，#8 是外键成环拉取的修复带的。调用点与键都没变，
只核对了这六行，表头日期照旧。
