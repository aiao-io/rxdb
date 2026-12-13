# resolveSearchBackend()

```ts
function resolveSearchBackend(adapter): SearchBackend;
```

Defined in: [packages/rx-plugin-search/src/backend/backend-registry.ts:125](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/backend/backend-registry.ts#L125)

解析当前 adapter 对应的搜索后端；不可用即抛。

## Parameters

| Parameter | Type                    | Description                                       |
| --------- | ----------------------- | ------------------------------------------------- |
| `adapter` | `string` \| `undefined` | `rx.config.sync.local.adapter` 读出的 adapter key |

## Returns

[`SearchBackend`](/api/rx-plugin-search/interfaces/SearchBackend.md)

后端实例

## Throws

adapter 未登记或登记为 `unverified`
