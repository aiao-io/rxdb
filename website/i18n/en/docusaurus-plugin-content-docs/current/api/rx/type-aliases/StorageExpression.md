# StorageExpression

```ts
type StorageExpression = 
  | JsonScalarStorageExpression
  | JsonDocumentStorageExpression;
```

Defined in: [rx/src/entity/storage-expression.ts:29](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/entity/storage-expression.ts#L29)

白名单表达式，不接受原始 SQL、函数回调或跨表引用。
