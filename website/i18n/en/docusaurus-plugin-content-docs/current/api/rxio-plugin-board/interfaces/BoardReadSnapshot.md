# BoardReadSnapshot

Defined in: [rxio-plugin-board/src/board-read.ts:11](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/board-read.ts#L11)

一块板的完整读取快照，关联与任务来自同一轮查询。

## Properties

### columns \{#columns\}

```ts
readonly columns: readonly Column[];
```

Defined in: [rxio-plugin-board/src/board-read.ts:12](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/board-read.ts#L12)

---

### labels \{#labels\}

```ts
readonly labels: readonly BoardLabel[];
```

Defined in: [rxio-plugin-board/src/board-read.ts:14](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/board-read.ts#L14)

---

### taskLabels \{#tasklabels\}

```ts
readonly taskLabels: ReadonlyMap<`${string}-${string}-${string}-${string}-${string}`, readonly BoardLabel[]>;
```

Defined in: [rxio-plugin-board/src/board-read.ts:15](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/board-read.ts#L15)

---

### tasks \{#tasks\}

```ts
readonly tasks: readonly Task[];
```

Defined in: [rxio-plugin-board/src/board-read.ts:13](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/board-read.ts#L13)
