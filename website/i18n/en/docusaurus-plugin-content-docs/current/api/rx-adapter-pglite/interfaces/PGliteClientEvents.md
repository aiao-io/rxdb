# PGliteClientEvents

Defined in: [packages/rx-adapter-pglite/src/PGliteClient.ts:224](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/PGliteClient.ts#L224)

PGlite 客户端事件映射：
每个 [PGliteChangeType](/api/rx-adapter-pglite/enumerations/PGliteChangeType.md) 对应一个 [PGliteChangeEvent](/api/rx-adapter-pglite/interfaces/PGliteChangeEvent.md)，
用于 [PGliteClient](/api/rx-adapter-pglite/classes/PGliteClient.md)（基于 [EventDispatcher](/api/utils/classes/EventDispatcher.md)）的 `addEventListener` 强类型推断。

## Properties

### DELETE \{#delete\}

```ts
DELETE: PGliteChangeEvent;
```

Defined in: [packages/rx-adapter-pglite/src/PGliteClient.ts:227](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/PGliteClient.ts#L227)

---

### INSERT \{#insert\}

```ts
INSERT: PGliteChangeEvent;
```

Defined in: [packages/rx-adapter-pglite/src/PGliteClient.ts:225](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/PGliteClient.ts#L225)

---

### UPDATE \{#update\}

```ts
UPDATE: PGliteChangeEvent;
```

Defined in: [packages/rx-adapter-pglite/src/PGliteClient.ts:226](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/PGliteClient.ts#L226)
