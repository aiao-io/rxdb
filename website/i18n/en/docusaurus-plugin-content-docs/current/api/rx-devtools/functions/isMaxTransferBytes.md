# isMaxTransferBytes()

```ts
function isMaxTransferBytes(value): value is number;
```

Defined in: [provider/limits.ts:22](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/provider/limits.ts#L22)

判断值是否为合法的 `maxTransferBytes`（0～1 GiB 的非负 safe integer）。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `value`   | `unknown` | 待检查值。  |

## Returns

`value is number`

合规时为 `true`。
