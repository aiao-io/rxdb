# SearchBackendDescriptor

Defined in: [packages/rx-plugin-search/src/backend/backend-registry.ts:39](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/backend/backend-registry.ts#L39)

单个 adapter 的登记项。

## Properties

### adapter \{#adapter\}

```ts
readonly adapter: string;
```

Defined in: [packages/rx-plugin-search/src/backend/backend-registry.ts:41](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/backend/backend-registry.ts#L41)

adapter 名，取自各适配器包导出的 `ADAPTER_NAME`

---

### backend \{#backend\}

```ts
readonly backend: SearchBackendId;
```

Defined in: [packages/rx-plugin-search/src/backend/backend-registry.ts:43](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/backend/backend-registry.ts#L43)

该 adapter 对应的后端

---

### reason? \{#reason\}

```ts
readonly reason?: string;
```

Defined in: [packages/rx-plugin-search/src/backend/backend-registry.ts:47](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/backend/backend-registry.ts#L47)

`unverified` 时必须给出的可判别原因

---

### status \{#status\}

```ts
readonly status: SearchBackendStatus;
```

Defined in: [packages/rx-plugin-search/src/backend/backend-registry.ts:45](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/backend/backend-registry.ts#L45)

登记状态
