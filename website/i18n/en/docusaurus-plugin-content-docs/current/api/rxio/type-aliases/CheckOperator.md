# CheckOperator

```ts
type CheckOperator = (typeof CHECK_OPERATORS)[number];
```

Defined in: [rxio/src/entity/check-constraint.ts:57](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/check-constraint.ts#L57)

CHECK 单行规则允许的操作符。

## Remarks

有意不复用查询的 `OperatorName`：那个联合含 `contains` / `startsWith` / `exists` 等
单行 CHECK 语义不一致或需要子查询的操作符，类型层就要挡住。
