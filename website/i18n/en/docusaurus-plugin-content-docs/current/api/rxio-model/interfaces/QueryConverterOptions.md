# QueryConverterOptions

Defined in: [rxio-model/src/query-builder/services/query-converter.service.ts:14](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/query-builder/services/query-converter.service.ts#L14)

转换选项

## Properties

### idGenerator? \{#idgenerator\}

```ts
idGenerator?: () => string;
```

Defined in: [rxio-model/src/query-builder/services/query-converter.service.ts:19](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/query-builder/services/query-converter.service.ts#L19)

ID 生成器

#### Returns

`string`

#### Default

```ts
generateId();
```
