# WorktreeSnapshotTable

Defined in: [rxio/src/worktree-snapshot.interface.ts:34](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/worktree-snapshot.interface.ts#L34)

一张要复制进快照库的表。

## Properties

### EntityType \{#entitytype\}

```ts
readonly EntityType: EntityType;
```

Defined in: [rxio/src/worktree-snapshot.interface.ts:36](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/worktree-snapshot.interface.ts#L36)

快照实例上的实体类：与主实例的实体同命名空间、同名

---

### pages \{#pages\}

```ts
readonly pages: AsyncIterable<WorktreeSnapshotPage>;
```

Defined in: [rxio/src/worktree-snapshot.interface.ts:38](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/worktree-snapshot.interface.ts#L38)

主库读出的页，按读出的顺序
