# EntityBaseType

```ts
type EntityBaseType = IEntityStaticType & (new (...args) => IEntity);
```

Defined in: [rxio/src/entity/entity.interface.ts:148](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity.interface.ts#L148)

实体基础类型

表示"继承自 [EntityBase](/api/rxio/classes/EntityBase.md) 的所有实体类"的公共形状；
主要给 rxdb-adapter 内部的工厂在拿不到具体实体类、又必须构造
`IRepository` 时使用。绝大多数业务代码应直接用 [EntityType](/api/rxio/type-aliases/EntityType.md)。
