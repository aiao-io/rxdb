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

Defined in: [rxio/src/entity/check-constraint.ts:35](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/check-constraint.ts#L35)

CHECK 的操作符白名单（US-030 AC#9）。`exists` / `contains` 系 / `startsWith` 系不在其中。
