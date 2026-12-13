# UpdateClassification

Defined in: [packages/rx/src/query/merge-update.utils.ts:191](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/query/merge-update.utils.ts#L191)

更新分类结果

## Properties

### matchBeforeIds \{#matchbeforeids\}

```ts
matchBeforeIds: Set<AiaoRxEntityId>;
```

Defined in: [packages/rx/src/query/merge-update.utils.ts:197](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/query/merge-update.utils.ts#L197)

更新前匹配条件的实体 ID

---

### matchNowIds \{#matchnowids\}

```ts
matchNowIds: Set<AiaoRxEntityId>;
```

Defined in: [packages/rx/src/query/merge-update.utils.ts:195](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/query/merge-update.utils.ts#L195)

当前匹配条件的实体 ID

---

### newlyMatchedIds \{#newlymatchedids\}

```ts
newlyMatchedIds: Set<AiaoRxEntityId>;
```

Defined in: [packages/rx/src/query/merge-update.utils.ts:199](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/query/merge-update.utils.ts#L199)

从 "不匹配" 变为 "匹配" 的实体

---

### newlyUnmatchedIds \{#newlyunmatchedids\}

```ts
newlyUnmatchedIds: Set<AiaoRxEntityId>;
```

Defined in: [packages/rx/src/query/merge-update.utils.ts:201](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/query/merge-update.utils.ts#L201)

从 "匹配" 变为 "不匹配" 的实体

---

### stillMatchedIds \{#stillmatchedids\}

```ts
stillMatchedIds: Set<AiaoRxEntityId>;
```

Defined in: [packages/rx/src/query/merge-update.utils.ts:203](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/query/merge-update.utils.ts#L203)

更新前后都匹配的实体

---

### updatedIds \{#updatedids\}

```ts
updatedIds: Set<AiaoRxEntityId>;
```

Defined in: [packages/rx/src/query/merge-update.utils.ts:193](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/query/merge-update.utils.ts#L193)

更新的实体 ID 集合
