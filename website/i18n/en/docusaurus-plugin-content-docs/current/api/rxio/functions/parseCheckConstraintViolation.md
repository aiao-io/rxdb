# parseCheckConstraintViolation()

```ts
function parseCheckConstraintViolation(cause):
  | {
      constraintName: string;
    }
  | undefined;
```

Defined in: [rxio/src/system/check-violation.ts:45](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/check-violation.ts#L45)

从原始数据库错误里解析 CHECK 违约的约束名。

## Parameters

| Parameter | Type      | Description          |
| --------- | --------- | -------------------- |
| `cause`   | `unknown` | 适配器抛出的原始错误 |

## Returns

\| \{
`constraintName`: `string`;
\}
\| `undefined`

约束名；不是 CHECK 违约时返回 `undefined`
