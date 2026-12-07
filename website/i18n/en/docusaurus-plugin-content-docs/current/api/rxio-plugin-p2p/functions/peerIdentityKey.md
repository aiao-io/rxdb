# peerIdentityKey()

```ts
function peerIdentityKey(identity): string;
```

Defined in: [rxio-plugin-p2p/src/session/identity.ts:20](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/session/identity.ts#L20)

身份的稳定键，用于按对端登记与去重；用户、设备或实例任一不同，键就不同。

## Parameters

| Parameter  | Type                                                                    |
| ---------- | ----------------------------------------------------------------------- |
| `identity` | [`P2PPeerIdentity`](/api/rxio-plugin-p2p/interfaces/P2PPeerIdentity.md) |

## Returns

`string`
