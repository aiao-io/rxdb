---
sidebar_label: 'UseRxDBOptional⟨T⟩'
---

# UseRxDBOptional`<T>`

```ts
type UseRxDBOptional<T> = (db?) => T | undefined;
```

Defined in: [rxio-react/src/rxio-react.tsx:55](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-react/src/rxio-react.tsx#L55)

从显式参数或最近的 Provider 读取 RxDB 的 hook 类型；未就绪时返回 `undefined`。

## Type Parameters

| Type Parameter                                                                  |
| ------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`RxDB`](/api/rxio/classes/RxDB.md) |

## Parameters

| Parameter | Type |
| --------- | ---- |
| `db?`     | `T`  |

## Returns

`T` \| `undefined`
