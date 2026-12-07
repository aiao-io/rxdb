# WriteOperation

```ts
type WriteOperation = 'insert' | 'update' | 'delete';
```

Defined in: [rxio-plugin-working-tree/src/working-tree/write-entry-matrix.ts:40](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/write-entry-matrix.ts#L40)

一次写的操作种类；只有 `update` 可能构不成净变化。
