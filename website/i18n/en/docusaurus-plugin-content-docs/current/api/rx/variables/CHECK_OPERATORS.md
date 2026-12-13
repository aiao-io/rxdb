# CHECK_OPERATORS

```ts
const CHECK_OPERATORS: readonly [
  '=',
  '!=',
  '<',
  '>',
  '<=',
  '>=',
  'in',
  'notIn',
  'between',
  'notBetween',
  'null',
  'notNull'
];
```

Defined in: [rx/src/entity/check-constraint.ts:35](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/entity/check-constraint.ts#L35)

CHECK 的操作符白名单（US-030 AC#9）。`exists` / `contains` 系 / `startsWith` 系不在其中。
