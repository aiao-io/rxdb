# AbstractEntityType

```ts
type AbstractEntityType = abstract new (...args) => object;
```

Defined in: [rxio/src/entity/entity.interface.ts:157](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity.interface.ts#L157)

抽象实体类型

只能被 `@Entity({ abstract: true })` 装饰的类。它**不会**触发
[Entity](/api/rxio/functions/Entity.md) 装饰器的子类化（运行时没有 `new`），所以常见于
`EntityBase` / `TreeAdjacencyListEntityBase` 这类只供继承的基类。

## Parameters

| Parameter | Type      |
| --------- | --------- |
| ...`args` | `never`[] |

## Returns

`object`
