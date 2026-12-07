# createP2PFileManifest()

```ts
function createP2PFileManifest(options): Promise<P2PFileManifest>;
```

Defined in: [rxio-plugin-p2p/src/chunking.ts:131](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-p2p/src/chunking.ts#L131)

从可随机读取的字节源构建不可变清单。

## Parameters

| Parameter            | Type                                                                                                                                                                                                                                    |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `options`            | \{ `chunkSize?`: `number`; `fileName`: `string`; `holderId?`: `string`; `readChunk`: (`offset`, `size`) => `Promise`&lt;`Uint8Array`&lt;`ArrayBufferLike`&gt;&gt;; `size`: `number`; `sourceUrl?`: `string`; `updatedAt?`: `number`; \} |
| `options.chunkSize?` | `number`                                                                                                                                                                                                                                |
| `options.fileName`   | `string`                                                                                                                                                                                                                                |
| `options.holderId?`  | `string`                                                                                                                                                                                                                                |
| `options.readChunk`  | (`offset`, `size`) => `Promise`&lt;`Uint8Array`&lt;`ArrayBufferLike`&gt;&gt;                                                                                                                                                            |
| `options.size`       | `number`                                                                                                                                                                                                                                |
| `options.sourceUrl?` | `string`                                                                                                                                                                                                                                |
| `options.updatedAt?` | `number`                                                                                                                                                                                                                                |

## Returns

`Promise`&lt;[`P2PFileManifest`](/api/rxio-plugin-p2p/interfaces/P2PFileManifest.md)&gt;
