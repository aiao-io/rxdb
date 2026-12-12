# PropertyCheckRule

```ts
type PropertyCheckRule = Omit<CheckRule, "field">;
```

Defined in: [rx/src/entity/check-constraint.ts:127](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/entity/check-constraint.ts#L127)

属性级 `check` 语法糖：一条省略 `field` 的规则，编译成以属性名为 `name` 的实体级 CHECK。
