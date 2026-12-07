# createSha256()

```ts
function createSha256(): Sha256Hasher;
```

Defined in: [rxio/src/system/sha256.ts:176](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/sha256.ts#L176)

创建增量 SHA-256 摘要器。

## Returns

[`Sha256Hasher`](/api/rxio/interfaces/Sha256Hasher.md)

新的摘要器，状态与其他实例互不影响

## Remarks

结果与 [sha256Hex](/api/rxio/functions/sha256Hex.md) 对同一段拼接字节的结果逐位相同；内部只缓存不足 64 字节的尾块，
常驻内存与输入总长无关。
