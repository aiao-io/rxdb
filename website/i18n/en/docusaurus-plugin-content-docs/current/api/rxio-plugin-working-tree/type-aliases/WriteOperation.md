# WriteOperation

```ts
type WriteOperation = 'insert' | 'update' | 'delete';
```

Defined in: [rxio-plugin-working-tree/src/working-tree/write-entry-matrix.ts:40](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/write-entry-matrix.ts#L40)

一次写的操作种类；只有 `update` 可能构不成净变化。
