# parseCheckConstraintViolation()

```ts
function parseCheckConstraintViolation(cause):
  | {
      constraintName: string;
    }
  | undefined;
```

Defined in: [packages/rx/src/system/check-violation.ts:45](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/check-violation.ts#L45)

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
