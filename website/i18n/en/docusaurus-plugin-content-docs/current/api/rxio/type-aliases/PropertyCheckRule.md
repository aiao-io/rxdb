# PropertyCheckRule

```ts
type PropertyCheckRule = Omit<CheckRule, 'field'>;
```

Defined in: [rxio/src/entity/check-constraint.ts:127](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/check-constraint.ts#L127)

属性级 `check` 语法糖：一条省略 `field` 的规则，编译成以属性名为 `name` 的实体级 CHECK。
