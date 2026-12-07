# KeyProviderUnlockOptions

Defined in: [rxio-adapter-encrypted/src/keyring.ts:80](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-encrypted/src/keyring.ts#L80)

通过异步 provider 获取 `CryptoKey` 或 32 字节原始密钥。provider 失败会被结构化包装。

## Extends

- `UnlockLifecycleOptions`

## Properties

### idleTimeoutMs? \{#idletimeoutms\}

```ts
idleTimeoutMs?: number;
```

Defined in: [rxio-adapter-encrypted/src/keyring.ts:60](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-encrypted/src/keyring.ts#L60)

#### Inherited from

`UnlockLifecycleOptions.idleTimeoutMs`

---

### keyProvider \{#keyprovider\}

```ts
keyProvider: () => Promise<Uint8Array<ArrayBufferLike> | CryptoKey>;
```

Defined in: [rxio-adapter-encrypted/src/keyring.ts:81](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-encrypted/src/keyring.ts#L81)

#### Returns

`Promise`&lt;`Uint8Array`&lt;`ArrayBufferLike`&gt; \| `CryptoKey`&gt;

---

### legacyEnvelopePolicy? \{#legacyenvelopepolicy\}

```ts
legacyEnvelopePolicy?: LegacyEnvelopePolicy;
```

Defined in: [rxio-adapter-encrypted/src/keyring.ts:61](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-encrypted/src/keyring.ts#L61)

#### Inherited from

`UnlockLifecycleOptions.legacyEnvelopePolicy`
