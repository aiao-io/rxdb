# UnlockOptions

```ts
type UnlockOptions = 
  | PassphraseUnlockOptions
  | CryptoKeyUnlockOptions
  | KeyBytesUnlockOptions
  | KeyProviderUnlockOptions;
```

Defined in: [rx-adapter-encrypted/src/keyring.ts:88](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-encrypted/src/keyring.ts#L88)

四种互斥密钥来源之一，可附带空闲锁定与旧信封迁移策略。
