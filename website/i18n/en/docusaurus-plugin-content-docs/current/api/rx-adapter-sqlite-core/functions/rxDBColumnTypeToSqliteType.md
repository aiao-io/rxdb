# rxDBColumnTypeToSqliteType()

```ts
function rxDBColumnTypeToSqliteType(property): SqliteDataType;
```

Defined in: [rx-adapter-sqlite-core/src/sqlite-core.utils.ts:129](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-sqlite-core/src/sqlite-core.utils.ts#L129)

将 RxDB 属性类型转换为 SQLite 数据类型

## Parameters

| Parameter             | Type                                             |
| --------------------- | ------------------------------------------------ |
| `property`            | \{ `encrypted?`: `boolean`; `type`: `string`; \} |
| `property.encrypted?` | `boolean`                                        |
| `property.type`       | `string`                                         |

## Returns

[`SqliteDataType`](/api/rx-adapter-sqlite-core/type-aliases/SqliteDataType.md)
