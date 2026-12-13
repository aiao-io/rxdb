# getEntityAccessScope()

```ts
function getEntityAccessScope(metadata): Required<EntityAccessScopeOptions> | undefined;
```

Defined in: [rx/src/entity/entity-permissions.ts:87](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/entity/entity-permissions.ts#L87)

读取实体行所属作用域的声明（US-029）

## Parameters

| Parameter  | Type                                                                                 | Description |
| ---------- | ------------------------------------------------------------------------------------ | ----------- |
| `metadata` | `Pick`&lt;[`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md), `"access"`&gt; | 实体元数据  |

## Returns

\| `Required`&lt;[`EntityAccessScopeOptions`](/api/rx/interfaces/EntityAccessScopeOptions.md)&gt;
\| `undefined`

`prefix` 已补齐（缺省 `''`）的声明；整条原型链都没声明 `access` 时为 `undefined`
