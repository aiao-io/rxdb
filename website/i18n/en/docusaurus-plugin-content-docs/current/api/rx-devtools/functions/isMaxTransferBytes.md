# isMaxTransferBytes()

```ts
function isMaxTransferBytes(value): value is number;
```

Defined in: [rx-devtools/src/provider/limits.ts:22](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-devtools/src/provider/limits.ts#L22)

判断值是否为合法的 `maxTransferBytes`（0～1 GiB 的非负 safe integer）。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `value`   | `unknown` | 待检查值。  |

## Returns

`value is number`

合规时为 `true`。
