---
sidebar_label: 'GraphWhere⟨T⟩'
---

# GraphWhere`<T>`

```ts
type GraphWhere<T> = RuleGroup<InstanceType<T>> | Partial<Record<Extract<keyof InstanceType<T>, string>, unknown>>;
```

Defined in: [packages/rx-plugin-graph/src/graph-repository.interface.ts:26](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-graph/src/graph-repository.interface.ts#L26)

图查询的节点过滤条件

## Type Parameters

| Type Parameter                                                                                 |
| ---------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) |

## Remarks

仅支持当前实体表的字段（简单键值匹配或 RuleGroup），**不支持关系字段**；
需要关系过滤时请使用普通 find 查询
