# PassphraseUnlockOptions

Defined in: [rx-adapter-encrypted/src/keyring.ts:65](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-encrypted/src/keyring.ts#L65)

通过 PBKDF2 passphrase 派生并校验持久化 keyring 的解锁参数。

## Extends

- `UnlockLifecycleOptions`

## Properties

### idleTimeoutMs? \{#idletimeoutms\}

```ts
idleTimeoutMs?: number;
```

Defined in: [rx-adapter-encrypted/src/keyring.ts:60](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-encrypted/src/keyring.ts#L60)

#### Inherited from

`UnlockLifecycleOptions.idleTimeoutMs`

---

### legacyEnvelopePolicy? \{#legacyenvelopepolicy\}

```ts
legacyEnvelopePolicy?: LegacyEnvelopePolicy;
```

Defined in: [rx-adapter-encrypted/src/keyring.ts:61](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-encrypted/src/keyring.ts#L61)

#### Inherited from

`UnlockLifecycleOptions.legacyEnvelopePolicy`

---

### passphrase \{#passphrase\}

```ts
passphrase: string;
```

Defined in: [rx-adapter-encrypted/src/keyring.ts:66](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-encrypted/src/keyring.ts#L66)
