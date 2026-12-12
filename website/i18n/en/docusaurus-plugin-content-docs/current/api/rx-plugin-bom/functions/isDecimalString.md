# isDecimalString()

```ts
function isDecimalString(value): value is string;
```

Defined in: [rx-plugin-bom/src/resolve/export-contract.ts:187](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/export-contract.ts#L187)

规范十进制串判定（与 [DECIMAL\_CANONICAL\_RE](/api/rx-plugin-bom/variables/DECIMAL_CANONICAL_RE.md) 同口径——存储层触发器与入口校验
共用同一份定义）：无符号、无指数、无前导零（单个 `0` 除外）、小数无尾随零。

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `value`   | `unknown` |

## Returns

`value is string`
