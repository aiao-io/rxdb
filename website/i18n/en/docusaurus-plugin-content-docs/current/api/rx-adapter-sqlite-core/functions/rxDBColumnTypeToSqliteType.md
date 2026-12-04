# rxDBColumnTypeToSqliteType()

```ts
function rxDBColumnTypeToSqliteType(property): SqliteDataType;
```

Defined in: [rx-adapter-sqlite-core/src/sqlite-core.utils.ts:127](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/src/sqlite-core.utils.ts#L127)

将 RxDB 属性类型转换为 SQLite 数据类型

## Parameters

| Parameter             | Type                                             |
| --------------------- | ------------------------------------------------ |
| `property`            | \{ `encrypted?`: `boolean`; `type`: `string`; \} |
| `property.encrypted?` | `boolean`                                        |
| `property.type`       | `string`                                         |

## Returns

[`SqliteDataType`](/api/rx-adapter-sqlite-core/type-aliases/SqliteDataType.md)
