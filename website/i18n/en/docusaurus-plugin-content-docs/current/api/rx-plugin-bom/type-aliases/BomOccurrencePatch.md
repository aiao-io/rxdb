# BomOccurrencePatch

```ts
type BomOccurrencePatch = Partial<Pick<BomLineOccurrence, 
  | "qty"
  | "componentScrap"
  | "operationSeq"
  | "effectiveFrom"
  | "effectiveTo">>;
```

Defined in: [rx-plugin-bom/src/view-types.ts:44](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/view-types.ts#L44)

行编辑仅暴露已交付的四类字段，写入仍经过 BOM 仓储。
