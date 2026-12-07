# ENTITY_FIELDS_DTO_VERSION

```ts
const ENTITY_FIELDS_DTO_VERSION: 1 = 1;
```

Defined in: [rxio/src/entity/entity-field.utils.ts:182](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-field.utils.ts#L182)

字段描述 DTO 的协议版本。

## Remarks

唯一真相源：`describeEntityFields()` 写入它，`parseEntityFieldsDescriptor()` 先校验它。
版本不匹配一律解析失败，不做跨版本兼容。
