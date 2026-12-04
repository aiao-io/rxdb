# PropertyCheckRule

```ts
type PropertyCheckRule = Omit<CheckRule, 'field'>;
```

Defined in: [rx/src/entity/check-constraint.ts:127](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/entity/check-constraint.ts#L127)

属性级 `check` 语法糖：一条省略 `field` 的规则，编译成以属性名为 `name` 的实体级 CHECK。
