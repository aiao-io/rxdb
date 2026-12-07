# createMemoryStorage()

```ts
function createMemoryStorage(initial?): StorageLike;
```

Defined in: [storage.ts:16](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/storage.ts#L16)

创建内存存储，用于 SSR、测试或存储不可用时的会话内持久化。

## Parameters

| Parameter  | Type                                                 | Description |
| ---------- | ---------------------------------------------------- | ----------- |
| `initial?` | `Readonly`&lt;`Record`&lt;`string`, `string`&gt;&gt; | 初始内容。  |

## Returns

[`StorageLike`](/api/rxio-admin/interfaces/StorageLike.md)

内存存储。
