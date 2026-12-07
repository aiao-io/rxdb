# quoteLiteral()

```ts
function quoteLiteral(value): string;
```

Defined in: [rxio-adapter-pglite/src/pglite.utils.ts:187](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/pglite.utils.ts#L187)

把字符串拼成 SQL 字符串字面量。

## Parameters

| Parameter | Type     | Description |
| --------- | -------- | ----------- |
| `value`   | `string` | 字符串原文  |

## Returns

`string`

单引号包裹、内部单引号已加倍的字面量

## Throws

RxDBError 值含 NUL 时

## Remarks

同 [quoteIdentifier](/api/rxio-adapter-pglite/functions/quoteIdentifier.md)，复用核心的 [sqlStringLiteral](/api/rxio/functions/sqlStringLiteral.md) 以保证全仓只有一套
「哪些输入不转义而是拒绝」的判据。
