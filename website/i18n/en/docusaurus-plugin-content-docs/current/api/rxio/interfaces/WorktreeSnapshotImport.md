# WorktreeSnapshotImport

Defined in: [rxio/src/worktree-snapshot.interface.ts:42](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/worktree-snapshot.interface.ts#L42)

一次快照导入：复制的表，与叠在复制出来的行上的增量。

## Properties

### actions \{#actions\}

```ts
readonly actions: SwitchVersionActions;
```

Defined in: [rxio/src/worktree-snapshot.interface.ts:51](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/worktree-snapshot.interface.ts#L51)

从主库当前 active 分支走到目标点的增量。

#### Remarks

补丁是变更日志里的存储形态，加密列是信封；只含快照实例上有的实体。

---

### tables \{#tables\}

```ts
readonly tables: readonly WorktreeSnapshotTable[];
```

Defined in: [rxio/src/worktree-snapshot.interface.ts:44](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/worktree-snapshot.interface.ts#L44)

要复制的表
