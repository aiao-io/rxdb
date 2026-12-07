# peerIdentityKey()

```ts
function peerIdentityKey(identity): string;
```

Defined in: [rxio-plugin-p2p/src/session/identity.ts:20](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-p2p/src/session/identity.ts#L20)

身份的稳定键，用于按对端登记与去重；用户、设备或实例任一不同，键就不同。

## Parameters

| Parameter  | Type                                                                    |
| ---------- | ----------------------------------------------------------------------- |
| `identity` | [`P2PPeerIdentity`](/api/rxio-plugin-p2p/interfaces/P2PPeerIdentity.md) |

## Returns

`string`
