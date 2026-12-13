# EntityBaseType

```ts
type EntityBaseType = IEntityStaticType & (new (...args) => IEntity);
```

Defined in: [packages/rx/src/entity/entity.interface.ts:148](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/entity.interface.ts#L148)

实体基础类型

表示"继承自 [EntityBase](/api/rx/classes/EntityBase.md) 的所有实体类"的公共形状；
主要给 rx-adapter 内部的工厂在拿不到具体实体类、又必须构造
`IRepository` 时使用。绝大多数业务代码应直接用 [EntityType](/api/rx/type-aliases/EntityType.md)。
