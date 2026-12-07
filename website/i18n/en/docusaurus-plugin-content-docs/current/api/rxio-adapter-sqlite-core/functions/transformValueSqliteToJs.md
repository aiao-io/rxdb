# transformValueSqliteToJs()

```ts
function transformValueSqliteToJs(value, property): unknown;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-core.utils.ts:231](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/sqlite-core.utils.ts#L231)

将 SQLite 类型值转换为 JS 类型

## Parameters

| Parameter  | Type                                                                                                                                                                | Description     |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| `value`    | `unknown`                                                                                                                                                           | SQLite 类型的值 |
| `property` | \| [`EntityPropertyMetadata`](/api/rxio/type-aliases/EntityPropertyMetadata.md) \| [`KeyValuePropertyMetadata`](/api/rxio/type-aliases/KeyValuePropertyMetadata.md) | 实体属性元数据  |

## Returns

`unknown`

JS 类型的值
