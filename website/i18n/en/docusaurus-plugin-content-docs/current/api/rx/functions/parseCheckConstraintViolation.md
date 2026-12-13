# parseCheckConstraintViolation()

```ts
function parseCheckConstraintViolation(cause):
  | {
      constraintName: string;
    }
  | undefined;
```

Defined in: [rx/src/system/check-violation.ts:45](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/system/check-violation.ts#L45)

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
