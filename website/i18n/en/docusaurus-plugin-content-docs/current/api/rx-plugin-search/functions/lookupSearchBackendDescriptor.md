# lookupSearchBackendDescriptor()

```ts
function lookupSearchBackendDescriptor(adapter): SearchBackendDescriptor | undefined;
```

Defined in: [packages/rx-plugin-search/src/backend/backend-registry.ts:104](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/backend/backend-registry.ts#L104)

查登记项。

## Parameters

| Parameter | Type                    | Description |
| --------- | ----------------------- | ----------- |
| `adapter` | `string` \| `undefined` | adapter 名  |

## Returns

\| [`SearchBackendDescriptor`](/api/rx-plugin-search/interfaces/SearchBackendDescriptor.md)
\| `undefined`

登记项；完全未登记时返回 `undefined`
