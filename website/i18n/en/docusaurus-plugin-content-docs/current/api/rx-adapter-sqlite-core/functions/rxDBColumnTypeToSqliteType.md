# rxDBColumnTypeToSqliteType()

```ts
function rxDBColumnTypeToSqliteType(property): SqliteDataType;
```

Defined in: [rx-adapter-sqlite-core/src/sqlite-core.utils.ts:129](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-adapter-sqlite-core/src/sqlite-core.utils.ts#L129)

将 RxDB 属性类型转换为 SQLite 数据类型

## Parameters

| Parameter             | Type                                             |
| --------------------- | ------------------------------------------------ |
| `property`            | \{ `encrypted?`: `boolean`; `type`: `string`; \} |
| `property.encrypted?` | `boolean`                                        |
| `property.type`       | `string`                                         |

## Returns

[`SqliteDataType`](/api/rx-adapter-sqlite-core/type-aliases/SqliteDataType.md)
