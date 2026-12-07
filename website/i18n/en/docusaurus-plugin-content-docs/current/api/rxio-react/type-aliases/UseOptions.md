---
sidebar_label: 'UseOptions⟨T⟩'
---

# UseOptions`<T>`

```ts
type UseOptions<T> = T | (() => T);
```

Defined in: [rxio-react/src/query-options.ts:13](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-react/src/query-options.ts#L13)

React 查询 hook 接受的选项形态。

## Type Parameters

| Type Parameter                    | Description    |
| --------------------------------- | -------------- |
| <a id="type-parameter-t"></a> `T` | 查询选项类型。 |

## Remarks

factory 可能在一次 render 中求值多次，且每次必须返回结构相等的结果；否则查询 hook
同步抛出 `TypeError`。选项按内容而非引用比较，合法实体游标会按查询排序字段投影，
其他类实例、函数、`Symbol` 等不可序列化值会被拒绝。
