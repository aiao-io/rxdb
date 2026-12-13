# WorkingTreeErrorState

Defined in: [packages/rx-plugin-working-tree/src/working-tree/async-state.ts:85](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/async-state.ts#L85)

调用抛错；错误已归一化成 `Error`，原实例原样透传。

## Properties

### error \{#error\}

```ts
readonly error: Error;
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/async-state.ts:90](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/async-state.ts#L90)

抛出来的错误；`instanceof` 与 `code` 都保留

---

### phase \{#phase\}

```ts
readonly phase: "error";
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/async-state.ts:87](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/async-state.ts#L87)

判别位
