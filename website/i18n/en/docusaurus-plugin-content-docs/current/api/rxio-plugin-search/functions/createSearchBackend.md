# createSearchBackend()

```ts
function createSearchBackend(id): SearchBackend;
```

Defined in: [rxio-plugin-search/src/backend/backend-registry.ts:114](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/src/backend/backend-registry.ts#L114)

按后端标识构造后端实例。

## Parameters

| Parameter | Type                                                                         | Description |
| --------- | ---------------------------------------------------------------------------- | ----------- |
| `id`      | [`SearchBackendId`](/api/rxio-plugin-search/type-aliases/SearchBackendId.md) | 后端标识    |

## Returns

[`SearchBackend`](/api/rxio-plugin-search/interfaces/SearchBackend.md)

后端实例
