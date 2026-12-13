# createSearchBackend()

```ts
function createSearchBackend(id): SearchBackend;
```

Defined in: [packages/rx-plugin-search/src/backend/backend-registry.ts:114](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/backend/backend-registry.ts#L114)

按后端标识构造后端实例。

## Parameters

| Parameter | Type                                                                       | Description |
| --------- | -------------------------------------------------------------------------- | ----------- |
| `id`      | [`SearchBackendId`](/api/rx-plugin-search/type-aliases/SearchBackendId.md) | 后端标识    |

## Returns

[`SearchBackend`](/api/rx-plugin-search/interfaces/SearchBackend.md)

后端实例
