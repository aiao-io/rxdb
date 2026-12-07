# get_table_name_by_entity_type()

```ts
function get_table_name_by_entity_type(EntityType, tableSet): string;
```

Defined in: [rxio-adapter-sqlite-core/src/table-name-resolver.ts:101](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/table-name-resolver.ts#L101)

实体在给定表集里的物理表名。

## Parameters

| Parameter    | Type                                                        | Description |
| ------------ | ----------------------------------------------------------- | ----------- |
| `EntityType` | [`EntityType`](/api/rxio/type-aliases/EntityType.md)        | 实体类型    |
| `tableSet`   | [`WorktreeTableSet`](/api/rxio/classes/WorktreeTableSet.md) | 表集        |

## Returns

`string`

未加引号的物理表名
