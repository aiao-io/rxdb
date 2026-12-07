# createSearchBackend()

```ts
function createSearchBackend(id): SearchBackend;
```

Defined in: [rxio-plugin-search/src/backend/backend-registry.ts:114](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-search/src/backend/backend-registry.ts#L114)

按后端标识构造后端实例。

## Parameters

| Parameter | Type                                                                         | Description |
| --------- | ---------------------------------------------------------------------------- | ----------- |
| `id`      | [`SearchBackendId`](/api/rxio-plugin-search/type-aliases/SearchBackendId.md) | 后端标识    |

## Returns

[`SearchBackend`](/api/rxio-plugin-search/interfaces/SearchBackend.md)

后端实例
