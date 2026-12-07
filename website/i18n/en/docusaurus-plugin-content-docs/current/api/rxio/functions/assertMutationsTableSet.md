# assertMutationsTableSet()

```ts
function assertMutationsTableSet<T>(rxdb, options): void;
```

Defined in: [rxio/src/entity/worktree-table-set-guard.ts:49](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/worktree-table-set-guard.ts#L49)

在批量写实际执行时核对实体所属表集；必须与写入共用事务边界。

## Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Parameters

| Parameter | Type                                                                      | Description    |
| --------- | ------------------------------------------------------------------------- | -------------- |
| `rxdb`    | [`RxDB`](/api/rxio/classes/RxDB.md)                                       | 发起写入的实例 |
| `options` | [`RxDBMutationsMap`](/api/rxio/interfaces/RxDBMutationsMap.md)&lt;`T`&gt; | 整批实体变更   |

## Returns

`void`

## Throws

[WorktreeTableSetMismatchError](/api/rxio/classes/WorktreeTableSetMismatchError.md) 实体来自另一套表时，整批拒绝
