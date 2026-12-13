# SearchStateSnapshot

Defined in: [packages/rx-plugin-search/src/core/search-state.ts:10](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/core/search-state.ts#L10)

状态机内部快照（包含所有可观察派生字段）。

## Properties

### error \{#error\}

```ts
error:
  | SearchExecutionError
  | undefined;
```

Defined in: [packages/rx-plugin-search/src/core/search-state.ts:13](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/core/search-state.ts#L13)

---

### hasMore \{#hasmore\}

```ts
hasMore: boolean;
```

Defined in: [packages/rx-plugin-search/src/core/search-state.ts:14](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/core/search-state.ts#L14)

---

### results \{#results\}

```ts
results: readonly Readonly<SearchResult>[];
```

Defined in: [packages/rx-plugin-search/src/core/search-state.ts:12](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/core/search-state.ts#L12)

---

### state \{#state\}

```ts
state: SearchState;
```

Defined in: [packages/rx-plugin-search/src/core/search-state.ts:11](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/core/search-state.ts#L11)
