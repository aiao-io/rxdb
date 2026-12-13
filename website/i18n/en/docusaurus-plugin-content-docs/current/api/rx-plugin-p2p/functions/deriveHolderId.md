# deriveHolderId()

```ts
function deriveHolderId(principal): string;
```

Defined in: [packages/rx-plugin-p2p/src/manifest.ts:44](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/manifest.ts#L44)

由认证身份派生稳定的持有者 ID；不把凭据本身写入清单。

## Parameters

| Parameter   | Type                                                            |
| ----------- | --------------------------------------------------------------- |
| `principal` | [`P2PPrincipal`](/api/rx-plugin-p2p/interfaces/P2PPrincipal.md) |

## Returns

`string`

## Throws

TypeError 主体或设备标识为空
