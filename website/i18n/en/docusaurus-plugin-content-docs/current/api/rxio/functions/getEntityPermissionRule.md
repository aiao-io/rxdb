# getEntityPermissionRule()

```ts
function getEntityPermissionRule(metadata, operation): EntityOperationRule | undefined;
```

Defined in: [rxio/src/entity/entity-permissions.ts:70](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-permissions.ts#L70)

读取实体对某个写操作的规则（US-029）

## Parameters

| Parameter   | Type                                                                                        | Description |
| ----------- | ------------------------------------------------------------------------------------------- | ----------- |
| `metadata`  | `Pick`&lt;[`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md), `"permissions"`&gt; | 实体元数据  |
| `operation` | [`EntityOperation`](/api/rxio/type-aliases/EntityOperation.md)                              | 写操作      |

## Returns

\| [`EntityOperationRule`](/api/rxio/interfaces/EntityOperationRule.md)
\| `undefined`

规则形式时为该规则；`'both'` / `'system'` 两种简写时为 `undefined`
