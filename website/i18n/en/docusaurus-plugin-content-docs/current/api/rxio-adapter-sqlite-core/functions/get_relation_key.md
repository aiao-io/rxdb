# get_relation_key()

```ts
function get_relation_key(relations, joinTableName, relation): string;
```

Defined in: [rxio-adapter-sqlite-core/src/query/sql\_alias.utils.ts:68](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/query/sql_alias.utils.ts#L68)

获取关系键

## Parameters

| Parameter       | Type                                                                         |
| --------------- | ---------------------------------------------------------------------------- |
| `relations`     | [`RelationPair`](/api/rxio-adapter-sqlite-core/interfaces/RelationPair.md)[] |
| `joinTableName` | `string`                                                                     |
| `relation`      | [`EntityRelationMetadata`](/api/rxio/type-aliases/EntityRelationMetadata.md) |

## Returns

`string`
