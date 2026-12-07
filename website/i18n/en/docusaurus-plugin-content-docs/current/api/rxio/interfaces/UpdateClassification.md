# UpdateClassification

Defined in: [rxio/src/query/merge-update.utils.ts:191](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/query/merge-update.utils.ts#L191)

更新分类结果

## Properties

### matchBeforeIds \{#matchbeforeids\}

```ts
matchBeforeIds: Set<RxDBEntityId>;
```

Defined in: [rxio/src/query/merge-update.utils.ts:197](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/query/merge-update.utils.ts#L197)

更新前匹配条件的实体 ID

---

### matchNowIds \{#matchnowids\}

```ts
matchNowIds: Set<RxDBEntityId>;
```

Defined in: [rxio/src/query/merge-update.utils.ts:195](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/query/merge-update.utils.ts#L195)

当前匹配条件的实体 ID

---

### newlyMatchedIds \{#newlymatchedids\}

```ts
newlyMatchedIds: Set<RxDBEntityId>;
```

Defined in: [rxio/src/query/merge-update.utils.ts:199](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/query/merge-update.utils.ts#L199)

从 "不匹配" 变为 "匹配" 的实体

---

### newlyUnmatchedIds \{#newlyunmatchedids\}

```ts
newlyUnmatchedIds: Set<RxDBEntityId>;
```

Defined in: [rxio/src/query/merge-update.utils.ts:201](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/query/merge-update.utils.ts#L201)

从 "匹配" 变为 "不匹配" 的实体

---

### stillMatchedIds \{#stillmatchedids\}

```ts
stillMatchedIds: Set<RxDBEntityId>;
```

Defined in: [rxio/src/query/merge-update.utils.ts:203](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/query/merge-update.utils.ts#L203)

更新前后都匹配的实体

---

### updatedIds \{#updatedids\}

```ts
updatedIds: Set<RxDBEntityId>;
```

Defined in: [rxio/src/query/merge-update.utils.ts:193](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/query/merge-update.utils.ts#L193)

更新的实体 ID 集合
