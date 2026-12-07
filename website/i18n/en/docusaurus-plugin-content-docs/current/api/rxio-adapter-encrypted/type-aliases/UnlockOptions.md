# UnlockOptions

```ts
type UnlockOptions =
  PassphraseUnlockOptions | CryptoKeyUnlockOptions | KeyBytesUnlockOptions | KeyProviderUnlockOptions;
```

Defined in: [rxio-adapter-encrypted/src/keyring.ts:88](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-encrypted/src/keyring.ts#L88)

四种互斥密钥来源之一，可附带空闲锁定与旧信封迁移策略。
