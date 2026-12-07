# lookupSearchBackendDescriptor()

```ts
function lookupSearchBackendDescriptor(adapter): SearchBackendDescriptor | undefined;
```

Defined in: [rxio-plugin-search/src/backend/backend-registry.ts:104](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-search/src/backend/backend-registry.ts#L104)

查登记项。

## Parameters

| Parameter | Type                    | Description |
| --------- | ----------------------- | ----------- |
| `adapter` | `string` \| `undefined` | adapter 名  |

## Returns

\| [`SearchBackendDescriptor`](/api/rxio-plugin-search/interfaces/SearchBackendDescriptor.md)
\| `undefined`

登记项；完全未登记时返回 `undefined`
