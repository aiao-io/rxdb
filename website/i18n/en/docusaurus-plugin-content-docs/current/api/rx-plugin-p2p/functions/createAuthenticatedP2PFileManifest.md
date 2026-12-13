# createAuthenticatedP2PFileManifest()

```ts
function createAuthenticatedP2PFileManifest(options): Promise<P2PManifestRecord>;
```

Defined in: [packages/rx-plugin-p2p/src/manifest.ts:125](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/manifest.ts#L125)

从已经认证的主体创建带持有声明的文件清单。

## Parameters

| Parameter            | Type                                                                                                                                                                                                                                                                                           |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `options`            | \{ `chunkSize?`: `number`; `fileName`: `string`; `principal`: [`P2PPrincipal`](/api/rx-plugin-p2p/interfaces/P2PPrincipal.md); `readChunk`: (`offset`, `size`) => `Promise`&lt;`Uint8Array`&lt;`ArrayBufferLike`&gt;&gt;; `size`: `number`; `sourceUrl?`: `string`; `updatedAt?`: `number`; \} |
| `options.chunkSize?` | `number`                                                                                                                                                                                                                                                                                       |
| `options.fileName`   | `string`                                                                                                                                                                                                                                                                                       |
| `options.principal`  | [`P2PPrincipal`](/api/rx-plugin-p2p/interfaces/P2PPrincipal.md)                                                                                                                                                                                                                                |
| `options.readChunk`  | (`offset`, `size`) => `Promise`&lt;`Uint8Array`&lt;`ArrayBufferLike`&gt;&gt;                                                                                                                                                                                                                   |
| `options.size`       | `number`                                                                                                                                                                                                                                                                                       |
| `options.sourceUrl?` | `string`                                                                                                                                                                                                                                                                                       |
| `options.updatedAt?` | `number`                                                                                                                                                                                                                                                                                       |

## Returns

`Promise`&lt;[`P2PManifestRecord`](/api/rx-plugin-p2p/interfaces/P2PManifestRecord.md)&gt;
