# verifyContentHash()

```ts
function verifyContentHash(chunks, expectedHash): Promise<boolean>;
```

Defined in: [packages/rx-plugin-p2p/src/chunking.ts:124](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/chunking.ts#L124)

校验完整文件的内容哈希。

## Parameters

| Parameter      | Type                                                    |
| -------------- | ------------------------------------------------------- |
| `chunks`       | `Iterable`&lt;`Uint8Array`&lt;`ArrayBufferLike`&gt;&gt; |
| `expectedHash` | `string`                                                |

## Returns

`Promise`&lt;`boolean`&gt;
