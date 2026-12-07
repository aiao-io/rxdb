# DevToolsSnapshotPage

Defined in: [provider/snapshot.ts:56](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/provider/snapshot.ts#L56)

一页快照记录。

## Properties

### complete \{#complete\}

```ts
readonly complete: boolean;
```

Defined in: [provider/snapshot.ts:64](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/provider/snapshot.ts#L64)

仅当本页是最后一页时为 `true`；**只有它为真时 panel 才可以下「两类缺失」的结论**。

---

### offset \{#offset\}

```ts
readonly offset: number;
```

Defined in: [provider/snapshot.ts:62](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/provider/snapshot.ts#L62)

本页在全量记录中的起始下标。

---

### records \{#records\}

```ts
readonly records: readonly DevToolsSnapshotRecord[];
```

Defined in: [provider/snapshot.ts:60](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/provider/snapshot.ts#L60)

本页记录，保持物化时的 `(logicalPath, id)` 次序。

---

### snapshotId \{#snapshotid\}

```ts
readonly snapshotId: string;
```

Defined in: [provider/snapshot.ts:58](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/provider/snapshot.ts#L58)

本页所属快照的身份；后续分页必须原样回传。
