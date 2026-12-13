---
sidebar_label: 'WorkingTreeStateSink⟨S⟩'
---

# WorkingTreeStateSink`<S>`

```ts
type WorkingTreeStateSink<S> = (state) => void;
```

Defined in: [rx-plugin-working-tree/src/working-tree/async-state.ts:202](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-working-tree/src/working-tree/async-state.ts#L202)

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
