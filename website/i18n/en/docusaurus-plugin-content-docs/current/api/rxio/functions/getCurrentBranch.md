# getCurrentBranch()

```ts
function getCurrentBranch(rxdb, tableSet?): Promise<RxDBBranch>;
```

Defined in: [rxio/src/system/system-repositories.ts:154](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/system-repositories.ts#L154)

取当前分支：本实例挂的那套表持有的分支；主表集没有激活分支时激活（或新建）`main`。

## Parameters

| Parameter   | Type                                                        | Default value           | Description                                                                                                                                                       |
| ----------- | ----------------------------------------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `rxdb`      | [`RxDB`](/api/rxio/classes/RxDB.md)                         | `undefined`             | RxDB 实例                                                                                                                                                         |
| `tableSet?` | [`WorktreeTableSet`](/api/rxio/classes/WorktreeTableSet.md) | `rxdb.worktreeTableSet` | 读哪一套表持有的分支，缺省是本实例挂的那套。QueryCache 同步的实体只在主表集， 它的变更记在主检出位的分支名下：出站队列挂在可写检出位上也按主表集读（US-314 B2.1） |

## Returns

`Promise`&lt;[`RxDBBranch`](/api/rxio/classes/RxDBBranch.md)&gt;

## Throws

[RxDBError](/api/rxio/classes/RxDBError.md) 挂在可写检出位上、而那套表持有的分支已经不见了时

## Remarks

查法取 `WorktreeTableSet.heldBranchWhere`（US-314 B1.4）：主表集照旧按 `activated` 查。
影子表集没有「恢复」一说——持有分支不见了就是检出位已经关掉，替它挑一条分支等于把写入挪到别的分支名下。
