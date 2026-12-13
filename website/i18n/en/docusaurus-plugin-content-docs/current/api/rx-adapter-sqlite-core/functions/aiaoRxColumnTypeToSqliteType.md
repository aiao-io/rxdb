# aiaoRxColumnTypeToSqliteType()

```ts
function aiaoRxColumnTypeToSqliteType(property): SqliteDataType;
```

Defined in: [packages/rx-adapter-sqlite-core/src/sqlite-core.utils.ts:129](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/sqlite-core.utils.ts#L129)

将 AiaoRx 属性类型转换为 SQLite 数据类型

## Parameters

| Parameter             | Type                                             |
| --------------------- | ------------------------------------------------ |
| `property`            | \{ `encrypted?`: `boolean`; `type`: `string`; \} |
| `property.encrypted?` | `boolean`                                        |
| `property.type`       | `string`                                         |

## Returns

[`SqliteDataType`](/api/rx-adapter-sqlite-core/type-aliases/SqliteDataType.md)
