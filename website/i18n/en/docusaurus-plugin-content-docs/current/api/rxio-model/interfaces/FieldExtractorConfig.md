# FieldExtractorConfig

Defined in: [rxio-model/src/query-builder/utils/metadata-field-extractor.ts:37](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/query-builder/utils/metadata-field-extractor.ts#L37)

字段提取器配置

## Properties

### relationQueryDeep? \{#relationquerydeep\}

```ts
relationQueryDeep?: number;
```

Defined in: [rxio-model/src/query-builder/utils/metadata-field-extractor.ts:39](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/query-builder/utils/metadata-field-extractor.ts#L39)

关系查询深度，默认 4

---

### systemFields? \{#systemfields\}

```ts
systemFields?: string[];
```

Defined in: [rxio-model/src/query-builder/utils/metadata-field-extractor.ts:41](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/query-builder/utils/metadata-field-extractor.ts#L41)

系统字段列表，默认 ['id', 'createdAt', 'updatedAt', 'createdBy', 'updatedBy']
