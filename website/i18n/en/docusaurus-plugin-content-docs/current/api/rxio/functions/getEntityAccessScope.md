# getEntityAccessScope()

```ts
function getEntityAccessScope(metadata): Required<EntityAccessScopeOptions> | undefined;
```

Defined in: [rxio/src/entity/entity-permissions.ts:87](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-permissions.ts#L87)

读取实体行所属作用域的声明（US-029）

## Parameters

| Parameter  | Type                                                                                   | Description |
| ---------- | -------------------------------------------------------------------------------------- | ----------- |
| `metadata` | `Pick`&lt;[`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md), `"access"`&gt; | 实体元数据  |

## Returns

\| `Required`&lt;[`EntityAccessScopeOptions`](/api/rxio/interfaces/EntityAccessScopeOptions.md)&gt;
\| `undefined`

`prefix` 已补齐（缺省 `''`）的声明；整条原型链都没声明 `access` 时为 `undefined`
