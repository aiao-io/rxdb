# DevToolsSnapshotCursor

Defined in: [provider/snapshot.ts:48](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/provider/snapshot.ts#L48)

分页游标；三个绑定条件（session、snapshot、页边界）里的后两个由它承载。

## Properties

### offset \{#offset\}

```ts
readonly offset: number;
```

Defined in: [provider/snapshot.ts:52](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/provider/snapshot.ts#L52)

页起始下标；必须落在已物化的页边界上。

---

### snapshotId \{#snapshotid\}

```ts
readonly snapshotId: string;
```

Defined in: [provider/snapshot.ts:50](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/provider/snapshot.ts#L50)

目标快照的身份。
