# ReplayCommitMarker

Defined in: [rxio-plugin-replay/src/types.ts:73](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/types.ts#L73)

录像里的一个 commit 标记（`listCommitMarkers()`）。

## Properties

### branchId \{#branchid\}

```ts
readonly branchId: string;
```

Defined in: [rxio-plugin-replay/src/types.ts:78](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/types.ts#L78)

---

### commitId \{#commitid\}

```ts
readonly commitId: string;
```

Defined in: [rxio-plugin-replay/src/types.ts:77](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/types.ts#L77)

---

### seq \{#seq\}

```ts
readonly seq: number;
```

Defined in: [rxio-plugin-replay/src/types.ts:74](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/types.ts#L74)

---

### timestamp \{#timestamp\}

```ts
readonly timestamp: number;
```

Defined in: [rxio-plugin-replay/src/types.ts:76](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/types.ts#L76)

标记事件的时间戳（epoch ms），即回放时间轴上的位置。
