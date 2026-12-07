# deleteIndexedDatabase()

```ts
function deleteIndexedDatabase(name): Promise<void>;
```

Defined in: [rxio-adapter-sqlite-core/src/worktree/drop-storage.ts:26](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/worktree/drop-storage.ts#L26)

删一个 IndexedDB 库；库不存在时什么都不做。

## Parameters

| Parameter | Type     | Description    |
| --------- | -------- | -------------- |
| `name`    | `string` | IndexedDB 库名 |

## Returns

`Promise`&lt;`void`&gt;

## Throws

[RxDBAdapterSqliteError](/api/rxio-adapter-sqlite-core/classes/RxDBAdapterSqliteError.md) 库被别的连接挡住超过宽限期；或删除本身失败
