# findCurrentSyncRecord()

```ts
function findCurrentSyncRecord(rxdb, namespace, entity, tableSet?): Promise<RxDBSync | undefined>;
```

Defined in: [rxio/src/sync-contract/sync-record-utils.ts:50](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/sync-record-utils.ts#L50)

**`Internal`**

读取某个 repository 在**当前分支**上的同步记录（只读，不创建）

## Parameters

| Parameter   | Type                                                        | Default value           | Description                                                                   |
| ----------- | ----------------------------------------------------------- | ----------------------- | ----------------------------------------------------------------------------- |
| `rxdb`      | [`RxDB`](/api/rxio/classes/RxDB.md)                         | `undefined`             | RxDB 实例                                                                     |
| `namespace` | `string`                                                    | `undefined`             | 命名空间                                                                      |
| `entity`    | `string`                                                    | `undefined`             | 实体名                                                                        |
| `tableSet?` | [`WorktreeTableSet`](/api/rxio/classes/WorktreeTableSet.md) | `rxdb.worktreeTableSet` | 按哪一套表持有的分支找记录，缺省是本实例挂的那套；QueryCache 出站队列传主表集 |

## Returns

`Promise`&lt;[`RxDBSync`](/api/rxio/classes/RxDBSync.md) \| `undefined`&gt;

同步记录；从未同步过（记录尚未懒创建）时返回 `undefined`

## Remarks

资格判定（pullIneligibility / pushIneligibility）需要 `enabled`，
但它必须发生在**碰远端之前**，而 [getOrCreateSyncRecord](/api/rxio/functions/getOrCreateSyncRecord.md) 的调用点在拉/推流程内部、
已经晚了。这里刻意只读不创建：判定阶段就写一条系统记录，会让「问一句能不能同步」
变成一次写事务。
