# lookupSearchBackendDescriptor()

```ts
function lookupSearchBackendDescriptor(adapter): SearchBackendDescriptor | undefined;
```

Defined in: [rx-plugin-search/src/backend/backend-registry.ts:104](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-search/src/backend/backend-registry.ts#L104)

查登记项。

## Parameters

| Parameter | Type                    | Description |
| --------- | ----------------------- | ----------- |
| `adapter` | `string` \| `undefined` | adapter 名  |

## Returns

\| [`SearchBackendDescriptor`](/api/rx-plugin-search/interfaces/SearchBackendDescriptor.md)
\| `undefined`

登记项；完全未登记时返回 `undefined`
