---
sidebar_label: 'IncrementalUpdateContext⟨T⟩'
---

# IncrementalUpdateContext`<T>`

Defined in: [packages/rx/src/query/merge-update.utils.ts:266](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/query/merge-update.utils.ts#L266)

一次增量合并的上下文：完整实体缓存 + 匹配状态分类。

## Type Parameters

| Type Parameter                                                                                 |
| ---------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) |

## Properties

### cache \{#cache\}

```ts
cache: UpdateDataCache<T>;
```

Defined in: [packages/rx/src/query/merge-update.utils.ts:268](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/query/merge-update.utils.ts#L268)

更新前/后完整实体的惰性缓存，供 handler 取 before/after 态

---

### classification \{#classification\}

```ts
classification: UpdateClassification;
```

Defined in: [packages/rx/src/query/merge-update.utils.ts:270](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/query/merge-update.utils.ts#L270)

各实体在本批更新前后的 where 匹配状态变化
