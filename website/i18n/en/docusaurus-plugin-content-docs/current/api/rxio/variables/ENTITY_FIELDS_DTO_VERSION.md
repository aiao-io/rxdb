# ENTITY_FIELDS_DTO_VERSION

```ts
const ENTITY_FIELDS_DTO_VERSION: 1 = 1;
```

Defined in: [rxio/src/entity/entity-field.utils.ts:182](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-field.utils.ts#L182)

字段描述 DTO 的协议版本。

## Remarks

唯一真相源：`describeEntityFields()` 写入它，`parseEntityFieldsDescriptor()` 先校验它。
版本不匹配一律解析失败，不做跨版本兼容。
