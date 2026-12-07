# UnlockOptions

```ts
type UnlockOptions =
  PassphraseUnlockOptions | CryptoKeyUnlockOptions | KeyBytesUnlockOptions | KeyProviderUnlockOptions;
```

Defined in: [rxio-adapter-encrypted/src/keyring.ts:88](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-encrypted/src/keyring.ts#L88)

四种互斥密钥来源之一，可附带空闲锁定与旧信封迁移策略。
