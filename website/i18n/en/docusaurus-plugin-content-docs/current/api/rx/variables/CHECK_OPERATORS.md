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

Defined in: [rx/src/entity/check-constraint.ts:35](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/entity/check-constraint.ts#L35)

CHECK 的操作符白名单（US-030 AC#9）。`exists` / `contains` 系 / `startsWith` 系不在其中。
