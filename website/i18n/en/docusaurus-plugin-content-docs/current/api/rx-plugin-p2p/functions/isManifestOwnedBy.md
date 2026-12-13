# isManifestOwnedBy()

```ts
function isManifestOwnedBy(manifest, principal): boolean;
```

Defined in: [packages/rx-plugin-p2p/src/manifest.ts:139](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/manifest.ts#L139)

判断清单是否由指定认证主体在指定设备上持有。

## Parameters

| Parameter   | Type                                                                                                  |
| ----------- | ----------------------------------------------------------------------------------------------------- |
| `manifest`  | `Pick`&lt;[`P2PManifestRecord`](/api/rx-plugin-p2p/interfaces/P2PManifestRecord.md), `"holderId"`&gt; |
| `principal` | [`P2PPrincipal`](/api/rx-plugin-p2p/interfaces/P2PPrincipal.md)                                       |

## Returns

`boolean`
