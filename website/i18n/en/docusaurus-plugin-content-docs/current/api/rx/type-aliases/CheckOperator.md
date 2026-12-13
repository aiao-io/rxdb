# CheckOperator

```ts
type CheckOperator = (typeof CHECK_OPERATORS)[number];
```

Defined in: [rx/src/entity/check-constraint.ts:57](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/entity/check-constraint.ts#L57)

CHECK 单行规则允许的操作符。

## Remarks

有意不复用查询的 `OperatorName`：那个联合含 `contains` / `startsWith` / `exists` 等
单行 CHECK 语义不一致或需要子查询的操作符，类型层就要挡住。
