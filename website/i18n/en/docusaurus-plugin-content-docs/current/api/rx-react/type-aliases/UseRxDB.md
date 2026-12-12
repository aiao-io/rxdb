---
sidebar_label: 'UseRxDB⟨T⟩'
---

# UseRxDB`<T>`

```ts
type UseRxDB<T> = (db?) => T;
```

Defined in: [rx-react/src/rx-react.tsx:52](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-react/src/rx-react.tsx#L52)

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
