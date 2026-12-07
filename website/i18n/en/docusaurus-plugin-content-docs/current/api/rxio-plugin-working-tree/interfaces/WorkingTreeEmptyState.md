---
sidebar_label: 'WorkingTreeEmptyState⟨T⟩'
---

# WorkingTreeEmptyState`<T>`

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:74](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L74)

调用成功，且结果是**有语义的空**。

## Remarks

`value` 照样在：empty 是 success 的细化，不是替代。丢掉值的话，一次空的 `status()`
里那三个 revision 就读不到了，调用方为了拿它们必须再查一次——而那一次拿到的可能已经
不是同一时刻的库。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Properties

### phase \{#phase\}

```ts
readonly phase: "empty";
```

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:76](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L76)

判别位

---

### value \{#value\}

```ts
readonly value: T;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:79](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L79)

原样的返回值，只是它是空的
