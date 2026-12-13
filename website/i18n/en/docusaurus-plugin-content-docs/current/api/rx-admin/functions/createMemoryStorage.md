# createMemoryStorage()

```ts
function createMemoryStorage(initial?): StorageLike;
```

Defined in: [rx-admin/src/storage.ts:16](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-admin/src/storage.ts#L16)

创建内存存储，用于 SSR、测试或存储不可用时的会话内持久化。

## Parameters

| Parameter  | Type                                                 | Description |
| ---------- | ---------------------------------------------------- | ----------- |
| `initial?` | `Readonly`&lt;`Record`&lt;`string`, `string`&gt;&gt; | 初始内容。  |

## Returns

[`StorageLike`](/api/rx-admin/interfaces/StorageLike.md)

内存存储。
