# declaredCheckViolationOf()

```ts
function declaredCheckViolationOf(cause, metadata): string | undefined;
```

Defined in: [rxio/src/system/check-violation.ts:64](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/check-violation.ts#L64)

判定原始错误是否为元数据声明的 CHECK 违约（用于消息里带不带冲突值的分支）。

## Parameters

| Parameter  | Type                                                         | Description          |
| ---------- | ------------------------------------------------------------ | -------------------- |
| `cause`    | `unknown`                                                    | 适配器抛出的原始错误 |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) | 写入实体的元数据     |

## Returns

`string` \| `undefined`

能反查到声明的 CHECK 时返回约束名
