---
sidebar_label: 'WorkingTreeSuccessState⟨T⟩'
---

# WorkingTreeSuccessState`<T>`

Defined in: [packages/rx-plugin-working-tree/src/working-tree/async-state.ts:60](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/async-state.ts#L60)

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

Defined in: [packages/rx-plugin-working-tree/src/working-tree/async-state.ts:62](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/async-state.ts#L62)

判别位

---

### value \{#value\}

```ts
readonly value: T;
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/async-state.ts:65](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/async-state.ts#L65)

原样的返回值；`CommitResult.ok === false` 的冲突也走这里
