# ExclusionRangeConflict

Defined in: [rxio/src/RxDBError.ts:349](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/RxDBError.ts#L349)

区间排他冲突里一维区间的双方取值（见 [RxDBExclusionViolationError](/api/rxio/classes/RxDBExclusionViolationError.md)）。

## Properties

### bounds \{#bounds\}

```ts
readonly bounds: "[)" | "[]";
```

Defined in: [rxio/src/RxDBError.ts:355](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/RxDBError.ts#L355)

区间边界：`[)` 左闭右开、`[]` 两端闭合

---

### existing \{#existing\}

```ts
readonly existing: readonly [unknown, unknown];
```

Defined in: [rxio/src/RxDBError.ts:359](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/RxDBError.ts#L359)

已有冲突行在该维的 `[起点, 终点]`；`null` 即该侧无界

---

### from \{#from\}

```ts
readonly from: string;
```

Defined in: [rxio/src/RxDBError.ts:351](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/RxDBError.ts#L351)

区间起点列（属性名）

---

### incoming \{#incoming\}

```ts
readonly incoming: readonly [unknown, unknown];
```

Defined in: [rxio/src/RxDBError.ts:357](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/RxDBError.ts#L357)

本次写入行在该维的 `[起点, 终点]`；`null` 即该侧无界

---

### to \{#to\}

```ts
readonly to: string;
```

Defined in: [rxio/src/RxDBError.ts:353](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/RxDBError.ts#L353)

区间终点列（属性名）
