---
sidebar_label: 'UseRxDB⟨T⟩'
---

# UseRxDB`<T>`

```ts
type UseRxDB<T> = (db?) => T;
```

Defined in: [rxio-react/src/rxio-react.tsx:52](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-react/src/rxio-react.tsx#L52)

从显式参数或最近的 Provider 读取 RxDB 的 hook 类型；未就绪时抛错。

## Type Parameters

| Type Parameter                                                                  |
| ------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`RxDB`](/api/rxio/classes/RxDB.md) |

## Parameters

| Parameter | Type |
| --------- | ---- |
| `db?`     | `T`  |

## Returns

`T`
