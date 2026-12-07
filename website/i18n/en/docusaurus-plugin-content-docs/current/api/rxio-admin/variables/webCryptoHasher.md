# webCryptoHasher

```ts
const webCryptoHasher: PasswordHasher;
```

Defined in: [widgets/lock.ts:24](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/widgets/lock.ts#L24)

基于 Web Crypto 的 PBKDF2-SHA256 哈希。

## Returns

哈希器。

## Throws

调用时环境没有 `crypto.subtle`（非 HTTPS 且非 localhost）则抛错，不做弱哈希退让。
