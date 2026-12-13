# PropertyCheckRule

```ts
type PropertyCheckRule = Omit<CheckRule, 'field'>;
```

Defined in: [packages/rx/src/entity/check-constraint.ts:127](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/check-constraint.ts#L127)

属性级 `check` 语法糖：一条省略 `field` 的规则，编译成以属性名为 `name` 的实体级 CHECK。
