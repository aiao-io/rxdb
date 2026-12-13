# getEntityAccessScope()

```ts
function getEntityAccessScope(metadata): EntityAccessScope | undefined;
```

Defined in: [packages/rx/src/entity/entity-permissions.ts:103](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/entity-permissions.ts#L103)

读取实体行所属作用域的声明（US-029、US-039）

## Parameters

| Parameter  | Type                                                                                 | Description |
| ---------- | ------------------------------------------------------------------------------------ | ----------- |
| `metadata` | `Pick`&lt;[`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md), `"access"`&gt; | 实体元数据  |

## Returns

[`EntityAccessScope`](/api/rx/type-aliases/EntityAccessScope.md) \| `undefined`

按属性时 `prefix` 已补齐（缺省 `''`）；`access: { scope: 'database' }` 为 `{ kind: 'database' }`；
整条原型链都没声明 `access` 时为 `undefined`

## Remarks

库级作用域的键不在实体元数据里：它属于打开库的那个实例（`rx.grants.databaseScope`）。
