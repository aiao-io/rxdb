# CryptoKeyUnlockOptions

Defined in: [packages/rx-adapter-encrypted/src/keyring.ts:70](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-encrypted/src/keyring.ts#L70)

通过具备 encrypt/decrypt usage 的 AES-GCM-256 `CryptoKey` 解锁。

## Extends

- `UnlockLifecycleOptions`

## Properties

### idleTimeoutMs? \{#idletimeoutms\}

```ts
idleTimeoutMs?: number;
```

Defined in: [packages/rx-adapter-encrypted/src/keyring.ts:60](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-encrypted/src/keyring.ts#L60)

#### Inherited from

`UnlockLifecycleOptions.idleTimeoutMs`

---

### key \{#key\}

```ts
key: CryptoKey;
```

Defined in: [packages/rx-adapter-encrypted/src/keyring.ts:71](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-encrypted/src/keyring.ts#L71)

---

### legacyEnvelopePolicy? \{#legacyenvelopepolicy\}

```ts
legacyEnvelopePolicy?: LegacyEnvelopePolicy;
```

Defined in: [packages/rx-adapter-encrypted/src/keyring.ts:61](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-encrypted/src/keyring.ts#L61)

#### Inherited from

`UnlockLifecycleOptions.legacyEnvelopePolicy`
