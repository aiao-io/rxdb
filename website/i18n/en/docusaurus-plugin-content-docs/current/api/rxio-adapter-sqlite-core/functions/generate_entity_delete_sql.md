# generate_entity_delete_sql()

```ts
function generate_entity_delete_sql<T>(metadata, tableSet, entity): object;
```

Defined in: [rxio-adapter-sqlite-core/src/entity/delete\_sql.ts:8](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/entity/delete_sql.ts#L8)

生成删除实体的 sql 语句

## Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Parameters

| Parameter  | Type                                                         |
| ---------- | ------------------------------------------------------------ |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) |
| `tableSet` | [`WorktreeTableSet`](/api/rxio/classes/WorktreeTableSet.md)  |
| `entity`   | `InstanceType`&lt;`T`&gt;                                    |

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
