---
sidebar_label: 'WorkingTreeSuccessState⟨T⟩'
---

# WorkingTreeSuccessState`<T>`

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:58](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L58)

调用成功，`value` 是它的返回值。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Properties

### phase \{#phase\}

```ts
readonly phase: "success";
```

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:60](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L60)

判别位

---

### value \{#value\}

```ts
readonly value: T;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:63](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L63)

原样的返回值；`CommitResult.ok === false` 的冲突也走这里
