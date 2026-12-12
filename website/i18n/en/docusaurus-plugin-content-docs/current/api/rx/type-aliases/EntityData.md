# EntityData

```ts
type EntityData = Record<string, unknown>;
```

Defined in: [rx/src/entity/entity.interface.ts:139](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/entity/entity.interface.ts#L139)

实体数据类型

通用的键值对数据对象 —— 仅用于 [Rule](/api/rx/type-aliases/Rule.md) / `RuleGroup` 等不限定
具体实体形状的场景；任何与实体属性耦合的字段声明都应当走
[EntityStaticType](/api/rx/type-aliases/EntityStaticType.md) 的派生路径，而不是用 `EntityData` 把"具体字段名"
抹平。
