# FieldExtractorConfig

Defined in: [rxio-model/dist/query-builder/utils/metadata-field-extractor.d.ts:32](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/utils/metadata-field-extractor.d.ts#L32)

字段提取器配置

## Properties

### relationQueryDeep? \{#relationquerydeep\}

```ts
relationQueryDeep?: number;
```

Defined in: [rxio-model/dist/query-builder/utils/metadata-field-extractor.d.ts:34](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/utils/metadata-field-extractor.d.ts#L34)

关系查询深度，默认 4

---

### systemFields? \{#systemfields\}

```ts
systemFields?: string[];
```

Defined in: [rxio-model/dist/query-builder/utils/metadata-field-extractor.d.ts:36](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/utils/metadata-field-extractor.d.ts#L36)

系统字段列表，默认 ['id', 'createdAt', 'updatedAt', 'createdBy', 'updatedBy']
