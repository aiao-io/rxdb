# EntityForeignKeyMetadata

```ts
type EntityForeignKeyMetadata = SetRequired<EntityForeignKeyMetadataOptions, 'mappedNamespace'>;
```

Defined in: [packages/rx/src/entity/property-types.interface.ts:605](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/property-types.interface.ts#L605)

归一化之后的实体级外键元数据

## Remarks

与 [EntityForeignKeyMetadataOptions](/api/rx/interfaces/EntityForeignKeyMetadataOptions.md) 的关系同 [EntityPropertyMetadata](/api/rx/type-aliases/EntityPropertyMetadata.md)：
`transitionMetadata()` 把缺省的 `mappedNamespace` 填成当前实体的命名空间，
于是下游做跨命名空间解析时不需要再知道「缺省继承」这条规则。
