# lookupSearchBackendDescriptor()

```ts
function lookupSearchBackendDescriptor(adapter): SearchBackendDescriptor | undefined;
```

Defined in: [rxio-plugin-search/src/backend/backend-registry.ts:104](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/src/backend/backend-registry.ts#L104)

查登记项。

## Parameters

| Parameter | Type                    | Description |
| --------- | ----------------------- | ----------- |
| `adapter` | `string` \| `undefined` | adapter 名  |

## Returns

\| [`SearchBackendDescriptor`](/api/rxio-plugin-search/interfaces/SearchBackendDescriptor.md)
\| `undefined`

登记项；完全未登记时返回 `undefined`
