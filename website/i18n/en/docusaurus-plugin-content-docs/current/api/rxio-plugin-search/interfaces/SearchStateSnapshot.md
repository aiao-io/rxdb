# SearchStateSnapshot

Defined in: [rxio-plugin-search/src/core/search-state.ts:10](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/src/core/search-state.ts#L10)

状态机内部快照（包含所有可观察派生字段）。

## Properties

### error \{#error\}

```ts
error:
  | SearchExecutionError
  | undefined;
```

Defined in: [rxio-plugin-search/src/core/search-state.ts:13](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/src/core/search-state.ts#L13)

---

### hasMore \{#hasmore\}

```ts
hasMore: boolean;
```

Defined in: [rxio-plugin-search/src/core/search-state.ts:14](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/src/core/search-state.ts#L14)

---

### results \{#results\}

```ts
results: readonly Readonly<SearchResult>[];
```

Defined in: [rxio-plugin-search/src/core/search-state.ts:12](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/src/core/search-state.ts#L12)

---

### state \{#state\}

```ts
state: SearchState;
```

Defined in: [rxio-plugin-search/src/core/search-state.ts:11](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/src/core/search-state.ts#L11)
