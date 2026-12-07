# EntityForeignKeyMetadata

```ts
type EntityForeignKeyMetadata = SetRequired<EntityForeignKeyMetadataOptions, 'mappedNamespace'>;
```

Defined in: [rxio/src/entity/property-types.interface.ts:597](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/property-types.interface.ts#L597)

归一化之后的实体级外键元数据

## Remarks

与 [EntityForeignKeyMetadataOptions](/api/rxio/interfaces/EntityForeignKeyMetadataOptions.md) 的关系同 [EntityPropertyMetadata](/api/rxio/type-aliases/EntityPropertyMetadata.md)：
`transitionMetadata()` 把缺省的 `mappedNamespace` 填成当前实体的命名空间，
于是下游做跨命名空间解析时不需要再知道「缺省继承」这条规则。
