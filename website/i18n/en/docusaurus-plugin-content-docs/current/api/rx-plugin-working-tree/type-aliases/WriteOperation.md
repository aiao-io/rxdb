# WriteOperation

```ts
type WriteOperation = 'insert' | 'update' | 'delete';
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/write-entry-matrix.ts:40](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/write-entry-matrix.ts#L40)

一次写的操作种类；只有 `update` 可能构不成净变化。
