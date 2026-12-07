# QueryConverterOptions

Defined in: [rxio-model/src/query-builder/services/query-converter.service.ts:14](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/query-builder/services/query-converter.service.ts#L14)

转换选项

## Properties

### idGenerator? \{#idgenerator\}

```ts
idGenerator?: () => string;
```

Defined in: [rxio-model/src/query-builder/services/query-converter.service.ts:19](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/query-builder/services/query-converter.service.ts#L19)

ID 生成器

#### Returns

`string`

#### Default

```ts
generateId();
```
