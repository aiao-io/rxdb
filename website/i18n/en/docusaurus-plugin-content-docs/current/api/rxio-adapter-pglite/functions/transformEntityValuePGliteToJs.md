# transformEntityValuePGliteToJs()

```ts
function transformEntityValuePGliteToJs(metadata, entity): Record<string, unknown>;
```

Defined in: [rxio-adapter-pglite/src/pglite.utils.ts:825](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/pglite.utils.ts#L825)

将实体对象中的所有值从 PGlite 格式转换为 JS 类型
主要用于 RxDBChange 表的 patch/inversePatch 字段

## Parameters

| Parameter  | Type                                                         | Description |
| ---------- | ------------------------------------------------------------ | ----------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) | 实体元数据  |
| `entity`   | `Record`&lt;`string`, `unknown`&gt;                          | 实体对象    |

## Returns

`Record`&lt;`string`, `unknown`&gt;

转换后的实体对象
