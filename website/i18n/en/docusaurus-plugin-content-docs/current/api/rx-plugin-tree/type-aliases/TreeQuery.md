---
sidebar_label: 'TreeQuery⟨T⟩'
---

# TreeQuery`<T>`

```ts
type TreeQuery<T> = FindDescendantsQuery<T> | FindAncestorsQuery<T> | CountDescendantsQuery<T> | CountAncestorsQuery<T>;
```

Defined in: [packages/rx-plugin-tree/src/query/tree-query.interface.ts:56](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-tree/src/query/tree-query.interface.ts#L56)

四支树查询任务的联合。

## Type Parameters

| Type Parameter                                                                                 |
| ---------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) |

## Remarks

与 [TreeQueryType](/api/rx-plugin-tree/type-aliases/TreeQueryType.md) 的双向一致性由
`__tests__/contracts/tree-query-type-parity.spec.ts` 钉死：这里加一支而
[TREE\_QUERY\_TYPE\_LIST](/api/rx-plugin-tree/variables/TREE_QUERY_TYPE_LIST.md) 没加（或反过来），那条断言编译失败。
