---
sidebar_label: 'GraphQueryResult⟨T⟩'
---

# GraphQueryResult`<T>`

```ts
type GraphQueryResult<T> = T[] & object;
```

Defined in: [rxio-plugin-graph/dist/graph-repository.interface.d.ts:118](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-graph/dist/graph-repository.interface.d.ts#L118)

带资源截断状态的图查询数组。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Type Declaration

### truncated?

```ts
readonly truncated?: boolean;
```

真实结果超过本次 limit，或路径搜索触及内部资源上限时为 true。
