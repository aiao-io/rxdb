# PGliteClientEvents

Defined in: [rx-adapter-pglite/src/PGliteClient.ts:219](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-pglite/src/PGliteClient.ts#L219)

PGlite 客户端事件映射：
每个 [PGliteChangeType](/api/rx-adapter-pglite/enumerations/PGliteChangeType.md) 对应一个 [PGliteChangeEvent](/api/rx-adapter-pglite/interfaces/PGliteChangeEvent.md)，
用于 [PGliteClient](/api/rx-adapter-pglite/classes/PGliteClient.md)（基于 [EventDispatcher](/api/utils/classes/EventDispatcher.md)）的 `addEventListener` 强类型推断。

## Properties

### DELETE \{#delete\}

```ts
DELETE: PGliteChangeEvent;
```

Defined in: [rx-adapter-pglite/src/PGliteClient.ts:222](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-pglite/src/PGliteClient.ts#L222)

---

### INSERT \{#insert\}

```ts
INSERT: PGliteChangeEvent;
```

Defined in: [rx-adapter-pglite/src/PGliteClient.ts:220](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-pglite/src/PGliteClient.ts#L220)

---

### UPDATE \{#update\}

```ts
UPDATE: PGliteChangeEvent;
```

Defined in: [rx-adapter-pglite/src/PGliteClient.ts:221](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-pglite/src/PGliteClient.ts#L221)
