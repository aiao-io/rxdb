# rxio-plugin-history

> Implements: [US-025 核心插件化外移](https://github.com/aiao-io/rxio/blob/main/requirements/stories/core/US-025-core-plugin-extraction.md)

历史、撤销重做与分支。装上它，`rxdb.versionManager` 才存在。

核心 `@aiao/rxio` 保留的是**原语**：三张系统表（`RxDBBranch` / `RxDBChange` / `RxDBSync`）、变更编解码、冲突模型、同步资格判定，以及 `getCurrentBranch()`。这些东西并不专属历史子系统——变更日志触发器直接写 `branchId`，`RxDBChange.branch` 会生成真实的 `REFERENCES rxdb$rxdb_branch(id)` 外键，整条响应式增量链路都跑在 `rxdb_change` 上。搬进本包的是**消费者**：读历史、撤销重做、建/切/合/删分支。

推拉同步的调度**不在这里**，它住在 [`@aiao/rxio-plugin-sync`](/api/rxio-plugin-sync/README.md)：`rxdb.syncManager.push()` / `.pull()` / `.sync()`。那个插件 `inject: ['plugin:history']`，反向没有依赖——本包不认识同步包。

## 安装

```bash
pnpm add @aiao/rxio @aiao/rxio-plugin-history
```

## 使用

```typescript
import { RxDB, SyncType } from '@aiao/rxio';
import { rxDBPluginHistory } from '@aiao/rxio-plugin-history';

const rxdb = new RxDB({
  dbName: 'notes',
  entities: [Note],
  sync: `{ type: SyncType.Full, local: { adapter: 'wa-sqlite' }, remote: { adapter: 'supabase' } }`
});

// 传工厂函数本身，不要调用它；必须早于 connect()——connect() 内部就会调 init()
rxdb.use(rxDBPluginHistory).adapter('wa-sqlite' /* … */);

await rxdb.connect('wa-sqlite');

// 撤销重做
await rxdb.versionManager.history().undo();
await rxdb.versionManager.history(Note).redo(2);

// 分支：在 feature-a 上改完，切回 main，再把 feature-a 合进当前分支
await rxdb.versionManager.createBranch('feature-a');
await rxdb.versionManager.switchBranch('feature-a');
// …在 feature-a 上的改动…
await rxdb.versionManager.switchBranch('main');
await rxdb.versionManager.mergeBranch('feature-a');
```

`use()` 的时机是有意义的：`use()` 在 `init()` 之前调用则插件在 `init()` 时装上，之后调用则立即装上，而 `connect()` 内部会调 `init()`。写在 `connect()` 后面，第一批变更已经错过了历史订阅。

## 主要能力

| 分组 | 入口                                                                                                                                      |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| 历史 | `history(scope?)` → `histories$` / `undoHistories$` / `redoHistories$` / `count$` / `undoBarrier$` / `redoBarrier$` / `undo()` / `redo()` |
| 分支 | `createBranch()` / `switchBranch()` / `mergeBranch()` / `removeBranch()`                                                                  |
| 对比 | `compareBranches()` / `previewMerge()`：不切换分支就对比两条分支、预览一次合并（含覆盖标注）                                              |
| 计数 | `pushableCount$` / `pullableCount$`                                                                                                       |
| 恢复 | `restoreEntity()`                                                                                                                         |

`history()` 的作用域按入参解析：无参 = 整库，传实体类 = 该仓储，传实例 = 该行。撤销一个跨作用域事务时抛 `RxDBCrossScopeTransactionError`，而不是只撤一半——半个事务比失败难查得多。

**撤销 / 重做停在子分支的分叉点。** 当前分支上不晚于某条子分支分叉点的变更已被那条子分支继承：撤销或重做它们会让子分支记下的反向补丁过期，切回当前分支时读到错值，对比与合并预览也跟着失真。所以它们不进 `undoHistories$`，`undo()` / `redo()` 撤到那一步时什么也不做；`undoBarrier$` / `redoBarrier$` 给出原因（`{ reason: 'inherited_by_branch', branchIds }`），UI 拿它说明按钮为什么点不了。建分支之前的改动，建完分支就撤不了——与 git 分支所基于的历史不改写同一个道理；删掉继承它们的子分支之后限制解除。要改回去，就再改一次。

实例挂在可写检出位上时（工作树插件的 `checkouts.mount()`），当前分支是那套表持有的分支：`mergeBranch()` 合进它、落在那套表里，只合进得了这套表的实体，`previewMerge()` 与 `compareBranches()` 同一口径（只列这套表的成员：不进影子表集的实体在检出位里切分支时不动）；可推送计数是 0（只有主检出位同步）。被可写检出位持有的分支 `removeBranch()` 删不掉，抛 `WorktreeBranchHeldError`。

## 没装插件时

`rxdb.versionManager` **不存在**（读到 `undefined`），核心不给一个什么都不做的空壳。这对下游是可见的契约而非退化路径：

- **DevTools**：`DevToolsRxDB.versionManager` 是可选成员，连接器据实报「分支能力不可用」，不会把它谎报成「一个分支都没有」。
- **同步状态枢纽**：`SyncStateHub` 留在核心，但可推送计数由本插件经 `bindPushableCount()` 接上。没装插件，那个读数就是无人维护——这正是实情。待拉数归 `@aiao/rxio-plugin-sync`：它接住远端适配器发出的 `requestPullableRefresh()`。
- **类型**：`versionManager` 由本包的 `declare module '@aiao/rxio'` 声明。只消费、不负责安装的模块（框架组件、共享 UI）应写 `import type {} from '@aiao/rxio-plugin-history';`——它把类型声明拉进编译单元，同时在 emit 时整句擦除，不产生运行时依赖。

## 连接纪元

插件声明 `lifecycle: 'scoped'`，三处宿主改动全部登记在 `install(scope)` 收到的作用域上，`disconnectAll()` 时逆序释放，宿主不调用 `destroy()`：`VersionManager` 实例本身（连同 `destroy()`）、`rxdb.versionManager` 槽位、`syncState.bindPushableCount()` 订阅。重新 `connect()` 装的是一个全新的管理器，而不是复活上一纪元那个——后者指向的事件总线已经拆了。

本包**不声明 `inject`**，所以它在 `init()` 里就装完；`@aiao/rxio-plugin-sync` 声明了 `inject: ['plugin:history']`，要等本包装好才轮到它，那个槽位得 `await connect()` 之后才在。

插件**不声明 `inject`**：`VersionManager.init()` 只挂监听与订阅，一条适配器读写都不发。声明 `adapter:local` 会把安装推到引导链之后，而分支流必须在第一条 `rxdb_change` 事件到达之前就订阅上。

`@aiao/rxio-plugin-history` —— 历史、撤销重做与分支。

## Remarks

核心 `@aiao/rxio` 只保留**原语**：三张系统表（RxDBBranch / `RxDBChange` /
`RxDBSync`）、变更编解码、冲突模型与同步资格判定。原因是这些东西并不属于历史子系统 ——
变更日志触发器直接写 `branchId`，`RxDBChange.branch` 会生成真实的
`REFERENCES rxdb$rxdb_branch(id)` 外键，整条响应式增量链路都跑在 `rxdb_change` 上。

搬进本包的是**消费者**：读历史、撤销重做、建/切/合/删分支。

推拉同步的调度**不在这里**。US-025 阶段 D 之后它住在 `@aiao/rxio-plugin-sync`：
`rxdb.syncManager.push()` / `.pull()` / `.sync()`。那个插件 `inject: ['plugin:history']`，
反向则没有依赖——本包不认识同步包。

## Example

```ts
import { rxDBPluginHistory } from '@aiao/rxio-plugin-history';

rxdb.use(rxDBPluginHistory);
await rxdb.connect();

// 撤销重做走作用域 API：无参 = 整库，传实体类 = 该仓储，传实例 = 该行
await rxdb.versionManager.history().undo();
```

## Classes

| Class                                                                                                | Description                                  |
| ---------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| [PushInFlightRegistry](/api/rxio-plugin-history/classes/PushInFlightRegistry.md)                     | 「哪些变更此刻正在飞往远端」的进程内登记处。 |
| [RxDBCrossScopeTransactionError](/api/rxio-plugin-history/classes/RxDBCrossScopeTransactionError.md) | 作用域 undo / redo 撞上跨作用域事务          |
| [RxDBPluginHistory](/api/rxio-plugin-history/classes/RxDBPluginHistory.md)                           | 历史 / 撤销重做 / 分支插件。                 |

## Interfaces

| Interface                                                                                     | Description                                                                                                                       |
| --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| [BranchComparison](/api/rxio-plugin-history/interfaces/BranchComparison.md)                   | `VersionManager.compareBranches()` 的回答。                                                                                       |
| [BranchDiffEntry](/api/rxio-plugin-history/interfaces/BranchDiffEntry.md)                     | 一个实体在两条分支之间的差异。                                                                                                    |
| [MergePreview](/api/rxio-plugin-history/interfaces/MergePreview.md)                           | `VersionManager.previewMerge()` 的回答。                                                                                          |
| [MergePreviewEntry](/api/rxio-plugin-history/interfaces/MergePreviewEntry.md)                 | 一次合并会落在目标分支上的一个实体。                                                                                              |
| [MergePreviewOptions](/api/rxio-plugin-history/interfaces/MergePreviewOptions.md)             | `VersionManager.previewMerge()` 的选项。                                                                                          |
| [NewBranchRowInput](/api/rxio-plugin-history/interfaces/NewBranchRowInput.md)                 | [write\_new\_branch](/api/rxio-plugin-history/functions/write_new_branch.md) 的入参：一条新分支在树上的位置，以及可选的点名提交。 |
| [PushInFlightSession](/api/rxio-plugin-history/interfaces/PushInFlightSession.md)             | 一次 push 调用期间持有的认领句柄。                                                                                                |
| [SwitchBranchActionReaders](/api/rxio-plugin-history/interfaces/SwitchBranchActionReaders.md) | 算切换分支所需操作要用到的最小仓库能力。                                                                                          |
| [SwitchBranchStep](/api/rxio-plugin-history/interfaces/SwitchBranchStep.md)                   | 分支切换步骤                                                                                                                      |
| [SyncHistoryBridge](/api/rxio-plugin-history/interfaces/SyncHistoryBridge.md)                 | 同步插件可见的历史侧能力。                                                                                                        |
| [VersionManager](/api/rxio-plugin-history/interfaces/VersionManager.md)                       | 版本管理器                                                                                                                        |

## Type Aliases

| Type Alias                                                                                    | Description                                  |
| --------------------------------------------------------------------------------------------- | -------------------------------------------- |
| [BranchDiffOperation](/api/rxio-plugin-history/type-aliases/BranchDiffOperation.md)           | 一个实体在两侧之间的净操作。                 |
| [MergePreviewConflict](/api/rxio-plugin-history/type-aliases/MergePreviewConflict.md)         | 一次合并撞上目标分支分叉以来改动的四种情形。 |
| [RxDBPluginHistoryOptions](/api/rxio-plugin-history/type-aliases/RxDBPluginHistoryOptions.md) | 本插件当前不接受任何选项                     |

## Variables

| Variable                                                                     | Description    |
| ---------------------------------------------------------------------------- | -------------- |
| [rxDBPluginHistory](/api/rxio-plugin-history/variables/rxDBPluginHistory.md) | 历史插件工厂。 |

## Functions

| Function                                                                                                           | Description                                                                                        |
| ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| [assert\_branch\_id\_free\_on\_remote](/api/rxio-plugin-history/functions/assert_branch_id_free_on_remote.md)      | 远端已有同名分支就拒绝。                                                                           |
| [compute\_switch\_branch\_actions](/api/rxio-plugin-history/functions/compute_switch_branch_actions.md)            | 用给定的仓库算「从当前 active 分支切到 `branchId`」要落的增删改—— switch\_branch\_actions 的本体。 |
| [find\_branch\_path\_to\_root](/api/rxio-plugin-history/functions/find_branch_path_to_root.md)                     | 沿 `parentId` 从一条分支走到它所在树的根，返回途经的全部分支（含自己，根在最后）。                 |
| [find\_switch\_branch\_step](/api/rxio-plugin-history/functions/find_switch_branch_step.md)                        | 算出树上两个节点之间的切换路径                                                                     |
| [forkPointOf](/api/rxio-plugin-history/functions/forkPointOf.md)                                                   | 读取分支的分叉点变更 id。                                                                          |
| [get\_branch\_max\_change](/api/rxio-plugin-history/functions/get_branch_max_change.md)                            | 读一条分支当前的 tip：它自己那些未被回滚的变更里 id 最大的那条。                                   |
| [get\_switch\_version\_actions](/api/rxio-plugin-history/functions/get_switch_version_actions.md)                  | 把一串变更折叠成切换版本要落的增删改。                                                             |
| [isIgnorableDetachedVersionEventError](/api/rxio-plugin-history/functions/isIgnorableDetachedVersionEventError.md) | 判断游离事件任务的错误是否可忽略                                                                   |
| [keep\_table\_set\_actions](/api/rxio-plugin-history/functions/keep_table_set_actions.md)                          | 增量只留这套表管的实体，判定见 table\_set\_scope。                                                 |
| [write\_new\_branch](/api/rxio-plugin-history/functions/write_new_branch.md)                                       | 在调用方的事务里写下一条新分支：分支行，再加每个系统贡献方的那几行。                               |
