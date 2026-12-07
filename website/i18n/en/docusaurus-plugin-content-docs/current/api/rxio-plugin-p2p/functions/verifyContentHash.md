# verifyContentHash()

```ts
function verifyContentHash(chunks, expectedHash): Promise<boolean>;
```

Defined in: [rxio-plugin-p2p/src/chunking.ts:124](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/chunking.ts#L124)

校验完整文件的内容哈希。

## Parameters

| Parameter      | Type                                                    |
| -------------- | ------------------------------------------------------- |
| `chunks`       | `Iterable`&lt;`Uint8Array`&lt;`ArrayBufferLike`&gt;&gt; |
| `expectedHash` | `string`                                                |

## Returns

`Promise`&lt;`boolean`&gt;
