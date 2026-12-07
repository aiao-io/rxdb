# getEntityPermission()

```ts
function getEntityPermission(metadata, operation): EntityOperationPermission;
```

Defined in: [rxio/src/entity/entity-permissions.ts:46](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-permissions.ts#L46)

读取实体对某个写操作的权限

## Parameters

| Parameter   | Type                                                                                        | Description |
| ----------- | ------------------------------------------------------------------------------------------- | ----------- |
| `metadata`  | `Pick`&lt;[`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md), `"permissions"`&gt; | 实体元数据  |
| `operation` | [`EntityOperation`](/api/rxio/type-aliases/EntityOperation.md)                              | 写操作      |

## Returns

[`EntityOperationPermission`](/api/rxio/type-aliases/EntityOperationPermission.md)

声明值；整条原型链都没声明时为 `'both'`
