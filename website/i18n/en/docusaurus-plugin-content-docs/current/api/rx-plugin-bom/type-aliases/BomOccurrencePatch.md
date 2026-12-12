# BomOccurrencePatch

```ts
type BomOccurrencePatch = Partial<
  Pick<BomLineOccurrence, 'qty' | 'componentScrap' | 'operationSeq' | 'effectiveFrom' | 'effectiveTo'>
>;
```

Defined in: [rx-plugin-bom/src/view-types.ts:44](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/view-types.ts#L44)

行编辑仅暴露已交付的四类字段，写入仍经过 BOM 仓储。
