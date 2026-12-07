# ColdReplayInvariantInput

Defined in: [rxio-plugin-working-tree/src/working-tree/cold-replay.ts:338](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/cold-replay.ts#L338)

[assertColdReplayInvariant](/api/rxio-plugin-working-tree/functions/assertColdReplayInvariant.md) 的入参。

## Properties

### actual \{#actual\}

```ts
readonly actual: ColdReplaySnapshot;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/cold-replay.ts:346](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/cold-replay.ts#L346)

业务表里读出来的实际内容

---

### entries \{#entries\}

```ts
readonly entries: readonly WorkingTreeEntry[];
```

Defined in: [rxio-plugin-working-tree/src/working-tree/cold-replay.ts:343](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/cold-replay.ts#L343)

该分支上全部未提交单元

---

### head \{#head\}

```ts
readonly head: ColdReplaySnapshot;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/cold-replay.ts:340](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/cold-replay.ts#L340)

HEAD 的业务数据投影
