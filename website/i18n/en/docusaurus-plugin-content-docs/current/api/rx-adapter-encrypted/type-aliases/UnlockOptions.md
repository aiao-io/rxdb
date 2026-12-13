# UnlockOptions

```ts
type UnlockOptions =
  PassphraseUnlockOptions | CryptoKeyUnlockOptions | KeyBytesUnlockOptions | KeyProviderUnlockOptions;
```

Defined in: [packages/rx-adapter-encrypted/src/keyring.ts:88](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-encrypted/src/keyring.ts#L88)

四种互斥密钥来源之一，可附带空闲锁定与旧信封迁移策略。
