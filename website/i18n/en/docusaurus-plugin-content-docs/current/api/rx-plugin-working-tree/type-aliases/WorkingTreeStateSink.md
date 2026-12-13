---
sidebar_label: 'WorkingTreeStateSink⟨S⟩'
---

# WorkingTreeStateSink`<S>`

```ts
type WorkingTreeStateSink<S> = (state) => void;
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/async-state.ts:216](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/async-state.ts#L216)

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
