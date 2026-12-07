# isMaxTransferBytes()

```ts
function isMaxTransferBytes(value): value is number;
```

Defined in: [provider/limits.ts:22](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/provider/limits.ts#L22)

判断值是否为合法的 `maxTransferBytes`（0～1 GiB 的非负 safe integer）。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `value`   | `unknown` | 待检查值。  |

## Returns

`value is number`

合规时为 `true`。
