# BomOccurrencePatch

```ts
type BomOccurrencePatch = Partial<
  Pick<BomLineOccurrence, 'qty' | 'componentScrap' | 'operationSeq' | 'effectiveFrom' | 'effectiveTo'>
>;
```

Defined in: [packages/rx-plugin-bom/src/view-types.ts:44](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L44)

行编辑仅暴露已交付的四类字段，写入仍经过 BOM 仓储。
