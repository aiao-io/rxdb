# QueryConverterOptions

Defined in: [rxio-model/dist/query-builder/services/query-converter.service.d.ts:6](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/services/query-converter.service.d.ts#L6)

转换选项

## Properties

### idGenerator? \{#idgenerator\}

```ts
idGenerator?: () => string;
```

Defined in: [rxio-model/dist/query-builder/services/query-converter.service.d.ts:11](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/services/query-converter.service.d.ts#L11)

ID 生成器

#### Returns

`string`

#### Default

```ts
generateId();
```
