---
sidebar_label: 'GraphWhere⟨T⟩'
---

# GraphWhere`<T>`

```ts
type GraphWhere<T> = RuleGroup<InstanceType<T>> | Partial<Record<Extract<keyof InstanceType<T>, string>, unknown>>;
```

Defined in: [rxio-plugin-graph/src/graph-repository.interface.ts:26](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-graph/src/graph-repository.interface.ts#L26)

图查询的节点过滤条件

## Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Remarks

仅支持当前实体表的字段（简单键值匹配或 RuleGroup），**不支持关系字段**；
需要关系过滤时请使用普通 find 查询
