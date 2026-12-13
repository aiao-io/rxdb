---
sidebar_label: 'UseAiaoRx⟨T⟩'
---

# UseAiaoRx`<T>`

```ts
type UseAiaoRx<T> = (db?) => T;
```

Defined in: [packages/rx-react/src/rx-react.tsx:52](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-react/src/rx-react.tsx#L52)

从显式参数或最近的 Provider 读取 AiaoRx 的 hook 类型；未就绪时抛错。

## Type Parameters

| Type Parameter                                                                    |
| --------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`AiaoRx`](/api/rx/classes/AiaoRx.md) |

## Parameters

| Parameter | Type |
| --------- | ---- |
| `db?`     | `T`  |

## Returns

`T`
