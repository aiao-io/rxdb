# peerIdentityKey()

```ts
function peerIdentityKey(identity): string;
```

Defined in: [packages/rx-plugin-p2p/src/session/identity.ts:20](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/session/identity.ts#L20)

身份的稳定键，用于按对端登记与去重；用户、设备或实例任一不同，键就不同。

## Parameters

| Parameter  | Type                                                                  |
| ---------- | --------------------------------------------------------------------- |
| `identity` | [`P2PPeerIdentity`](/api/rx-plugin-p2p/interfaces/P2PPeerIdentity.md) |

## Returns

`string`
