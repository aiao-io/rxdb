# isManifestOwnedBy()

```ts
function isManifestOwnedBy(manifest, principal): boolean;
```

Defined in: [rxio-plugin-p2p/src/manifest.ts:139](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-p2p/src/manifest.ts#L139)

判断清单是否由指定认证主体在指定设备上持有。

## Parameters

| Parameter   | Type                                                                                                    |
| ----------- | ------------------------------------------------------------------------------------------------------- |
| `manifest`  | `Pick`&lt;[`P2PManifestRecord`](/api/rxio-plugin-p2p/interfaces/P2PManifestRecord.md), `"holderId"`&gt; |
| `principal` | [`P2PPrincipal`](/api/rxio-plugin-p2p/interfaces/P2PPrincipal.md)                                       |

## Returns

`boolean`
