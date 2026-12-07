# createAuthenticatedP2PFileManifest()

```ts
function createAuthenticatedP2PFileManifest(options): Promise<P2PManifestRecord>;
```

Defined in: [rxio-plugin-p2p/src/manifest.ts:125](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/manifest.ts#L125)

从已经认证的主体创建带持有声明的文件清单。

## Parameters

| Parameter            | Type                                                                                                                                                                                                                                                                                             |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `options`            | \{ `chunkSize?`: `number`; `fileName`: `string`; `principal`: [`P2PPrincipal`](/api/rxio-plugin-p2p/interfaces/P2PPrincipal.md); `readChunk`: (`offset`, `size`) => `Promise`&lt;`Uint8Array`&lt;`ArrayBufferLike`&gt;&gt;; `size`: `number`; `sourceUrl?`: `string`; `updatedAt?`: `number`; \} |
| `options.chunkSize?` | `number`                                                                                                                                                                                                                                                                                         |
| `options.fileName`   | `string`                                                                                                                                                                                                                                                                                         |
| `options.principal`  | [`P2PPrincipal`](/api/rxio-plugin-p2p/interfaces/P2PPrincipal.md)                                                                                                                                                                                                                                |
| `options.readChunk`  | (`offset`, `size`) => `Promise`&lt;`Uint8Array`&lt;`ArrayBufferLike`&gt;&gt;                                                                                                                                                                                                                     |
| `options.size`       | `number`                                                                                                                                                                                                                                                                                         |
| `options.sourceUrl?` | `string`                                                                                                                                                                                                                                                                                         |
| `options.updatedAt?` | `number`                                                                                                                                                                                                                                                                                         |

## Returns

`Promise`&lt;[`P2PManifestRecord`](/api/rxio-plugin-p2p/interfaces/P2PManifestRecord.md)&gt;
