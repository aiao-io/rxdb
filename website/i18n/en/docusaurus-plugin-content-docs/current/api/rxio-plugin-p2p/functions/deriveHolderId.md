# deriveHolderId()

```ts
function deriveHolderId(principal): string;
```

Defined in: [rxio-plugin-p2p/src/manifest.ts:44](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/manifest.ts#L44)

由认证身份派生稳定的持有者 ID；不把凭据本身写入清单。

## Parameters

| Parameter   | Type                                                              |
| ----------- | ----------------------------------------------------------------- |
| `principal` | [`P2PPrincipal`](/api/rxio-plugin-p2p/interfaces/P2PPrincipal.md) |

## Returns

`string`

## Throws

TypeError 主体或设备标识为空
