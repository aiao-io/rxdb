# verifyContentHash()

```ts
function verifyContentHash(chunks, expectedHash): Promise<boolean>;
```

Defined in: [rx-plugin-p2p/src/chunking.ts:124](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-p2p/src/chunking.ts#L124)

校验完整文件的内容哈希。

## Parameters

| Parameter      | Type                                                    |
| -------------- | ------------------------------------------------------- |
| `chunks`       | `Iterable`&lt;`Uint8Array`&lt;`ArrayBufferLike`&gt;&gt; |
| `expectedHash` | `string`                                                |

## Returns

`Promise`&lt;`boolean`&gt;
