# createChunkRequestHandler()

```ts
function createChunkRequestHandler(manifest, readRange): (request, signal?) => Promise<Uint8Array<ArrayBufferLike>>;
```

Defined in: [packages/rx-plugin-p2p/src/transfer.ts:497](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/transfer.ts#L497)

建立只服务本清单内容的块请求处理器。

## Parameters

| Parameter   | Type                                                                         |
| ----------- | ---------------------------------------------------------------------------- |
| `manifest`  | [`P2PFileManifest`](/api/rx-plugin-p2p/interfaces/P2PFileManifest.md)        |
| `readRange` | (`offset`, `size`) => `Promise`&lt;`Uint8Array`&lt;`ArrayBufferLike`&gt;&gt; |

## Returns

(`request`, `signal?`) => `Promise`&lt;`Uint8Array`&lt;`ArrayBufferLike`&gt;&gt;

## Remarks

请求按字节区间取数，持有方不必与请求方使用同一块大小；字节正确性由请求方按自己的清单校验。
