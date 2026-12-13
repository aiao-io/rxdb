# WriteOperation

```ts
type WriteOperation = 'insert' | 'update' | 'delete';
```

Defined in: [rx-plugin-working-tree/src/working-tree/write-entry-matrix.ts:40](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-working-tree/src/working-tree/write-entry-matrix.ts#L40)

一次写的操作种类；只有 `update` 可能构不成净变化。
