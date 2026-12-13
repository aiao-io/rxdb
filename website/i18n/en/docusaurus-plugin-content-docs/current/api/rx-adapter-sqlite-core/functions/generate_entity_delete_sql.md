# generate_entity_delete_sql()

```ts
function generate_entity_delete_sql<T>(metadata, tableSet, entity): object;
```

Defined in: [packages/rx-adapter-sqlite-core/src/entity/delete\_sql.ts:8](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/entity/delete_sql.ts#L8)

生成删除实体的 sql 语句

## Type Parameters

| Type Parameter                                                                                 |
| ---------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) |

## Parameters

| Parameter  | Type                                                       |
| ---------- | ---------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) |
| `tableSet` | [`WorktreeTableSet`](/api/rx/classes/WorktreeTableSet.md)  |
| `entity`   | `InstanceType`&lt;`T`&gt;                                  |

## Returns

`object`

### params

```ts
params: any[];
```

### sql

```ts
sql: string;
```
