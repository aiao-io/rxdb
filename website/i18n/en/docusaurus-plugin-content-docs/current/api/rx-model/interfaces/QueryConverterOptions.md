# QueryConverterOptions

Defined in: [packages/rx-model/src/query-builder/services/query-converter.service.ts:14](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/query-builder/services/query-converter.service.ts#L14)

转换选项

## Properties

### idGenerator? \{#idgenerator\}

```ts
idGenerator?: () => string;
```

Defined in: [packages/rx-model/src/query-builder/services/query-converter.service.ts:19](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/query-builder/services/query-converter.service.ts#L19)

ID 生成器

#### Returns

`string`

#### Default

```ts
generateId();
```
