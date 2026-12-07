# CryptoEnvelope

Defined in: [rxio-adapter-encrypted/src/envelope.ts:24](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-encrypted/src/envelope.ts#L24)

解码后的 AES-GCM 信封字段。二进制字段均为独立的 `Uint8Array`。

## Properties

### alg \{#alg\}

```ts
alg: 'AGCM256';
```

Defined in: [rxio-adapter-encrypted/src/envelope.ts:26](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-encrypted/src/envelope.ts#L26)

---

### ct \{#ct\}

```ts
ct: Uint8Array;
```

Defined in: [rxio-adapter-encrypted/src/envelope.ts:29](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-encrypted/src/envelope.ts#L29)

---

### iv \{#iv\}

```ts
iv: Uint8Array;
```

Defined in: [rxio-adapter-encrypted/src/envelope.ts:28](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-encrypted/src/envelope.ts#L28)

---

### kid \{#kid\}

```ts
kid: string;
```

Defined in: [rxio-adapter-encrypted/src/envelope.ts:27](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-encrypted/src/envelope.ts#L27)

---

### tag \{#tag\}

```ts
tag: Uint8Array;
```

Defined in: [rxio-adapter-encrypted/src/envelope.ts:30](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-encrypted/src/envelope.ts#L30)

---

### v \{#v\}

```ts
v: EnvelopeVersion;
```

Defined in: [rxio-adapter-encrypted/src/envelope.ts:25](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-encrypted/src/envelope.ts#L25)
