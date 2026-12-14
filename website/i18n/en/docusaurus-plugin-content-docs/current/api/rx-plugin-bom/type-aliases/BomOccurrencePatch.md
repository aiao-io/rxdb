# BomOccurrencePatch

```ts
type BomOccurrencePatch = Partial<
  Pick<BomLineOccurrence, 'qty' | 'componentScrap' | 'operationSeq' | 'effectiveFrom' | 'effectiveTo'>
>;
```

Defined in: [rx-plugin-bom/src/view-types.ts:44](https://github.com/aiao-io/rx/blob/da799daec8cebad164b93593b42ca9bf3e33f362/packages/rx-plugin-bom/src/view-types.ts#L44)

行编辑仅暴露已交付的四类字段，写入仍经过 BOM 仓储。
