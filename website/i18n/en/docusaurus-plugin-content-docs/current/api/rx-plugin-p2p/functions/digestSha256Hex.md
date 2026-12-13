# digestSha256Hex()

```ts
function digestSha256Hex(bytes): Promise<string>;
```

Defined in: [packages/rx-plugin-p2p/src/chunking.ts:73](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/chunking.ts#L73)

计算一段字节的 SHA-256，返回 64 位小写 hex。

## Parameters

| Parameter | Type         |
| --------- | ------------ |
| `bytes`   | `Uint8Array` |

## Returns

`Promise`&lt;`string`&gt;

## Remarks

有 WebCrypto 时走平台原生摘要；局域网里经 http 打开的页面不是安全上下文，没有 `crypto.subtle`，
此时改用 `@aiao/rx` 的同步实现，两者结果逐位相同。
