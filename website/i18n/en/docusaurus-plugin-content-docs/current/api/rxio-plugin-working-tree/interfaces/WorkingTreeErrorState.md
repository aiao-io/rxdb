# WorkingTreeErrorState

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:83](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L83)

调用抛错；错误已归一化成 `Error`，原实例原样透传。

## Properties

### error \{#error\}

```ts
readonly error: Error;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:88](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L88)

抛出来的错误；`instanceof` 与 `code` 都保留

---

### phase \{#phase\}

```ts
readonly phase: "error";
```

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:85](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L85)

判别位
