# rxDBColumnTypeToSqliteType()

```ts
function rxDBColumnTypeToSqliteType(property): SqliteDataType;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-core.utils.ts:127](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/sqlite-core.utils.ts#L127)

将 RxDB 属性类型转换为 SQLite 数据类型

## Parameters

| Parameter             | Type                                             |
| --------------------- | ------------------------------------------------ |
| `property`            | \{ `encrypted?`: `boolean`; `type`: `string`; \} |
| `property.encrypted?` | `boolean`                                        |
| `property.type`       | `string`                                         |

## Returns

[`SqliteDataType`](/api/rxio-adapter-sqlite-core/type-aliases/SqliteDataType.md)
