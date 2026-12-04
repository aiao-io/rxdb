---
sidebar_label: 'UseRxDB⟨T⟩'
---

# UseRxDB`<T>`

```ts
type UseRxDB<T> = (db?) => T;
```

Defined in: [rx-react/src/rx-react.tsx:52](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/rx-react/src/rx-react.tsx#L52)

从显式参数或最近的 Provider 读取 RxDB 的 hook 类型；未就绪时抛错。

## Type Parameters

| Type Parameter                                                                |
| ----------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`RxDB`](/api/rx/classes/RxDB.md) |

## Parameters

| Parameter | Type |
| --------- | ---- |
| `db?`     | `T`  |

## Returns

`T`
