---
sidebar_label: 'WorkingTreeStateSink⟨S⟩'
---

# WorkingTreeStateSink`<S>`

```ts
type WorkingTreeStateSink<S> = (state) => void;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:202](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L202)

状态的去处；三端各自把它接到本框架的响应式原语上。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-s"></a> `S` |

## Parameters

| Parameter | Type |
| --------- | ---- |
| `state`   | `S`  |

## Returns

`void`
