# SearchBackendDescriptor

Defined in: [rxio-plugin-search/src/backend/backend-registry.ts:39](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/src/backend/backend-registry.ts#L39)

单个 adapter 的登记项。

## Properties

### adapter \{#adapter\}

```ts
readonly adapter: string;
```

Defined in: [rxio-plugin-search/src/backend/backend-registry.ts:41](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/src/backend/backend-registry.ts#L41)

adapter 名，取自各适配器包导出的 `ADAPTER_NAME`

---

### backend \{#backend\}

```ts
readonly backend: SearchBackendId;
```

Defined in: [rxio-plugin-search/src/backend/backend-registry.ts:43](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/src/backend/backend-registry.ts#L43)

该 adapter 对应的后端

---

### reason? \{#reason\}

```ts
readonly reason?: string;
```

Defined in: [rxio-plugin-search/src/backend/backend-registry.ts:47](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/src/backend/backend-registry.ts#L47)

`unverified` 时必须给出的可判别原因

---

### status \{#status\}

```ts
readonly status: SearchBackendStatus;
```

Defined in: [rxio-plugin-search/src/backend/backend-registry.ts:45](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/src/backend/backend-registry.ts#L45)

登记状态
