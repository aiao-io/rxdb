# QueryConverterOptions

Defined in: [rxio-model/dist/query-builder/services/query-converter.service.d.ts:6](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-converter.service.d.ts#L6)

转换选项

## Properties

### idGenerator? \{#idgenerator\}

```ts
idGenerator?: () => string;
```

Defined in: [rxio-model/dist/query-builder/services/query-converter.service.d.ts:11](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-converter.service.d.ts#L11)

ID 生成器

#### Returns

`string`

#### Default

```ts
generateId();
```
