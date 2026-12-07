# WorkingTreeAsyncStates

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:139](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L139)

三端入口持有的全部状态，一项能力一个字段。

## Remarks

键集是 US-306 阶段 C 收口的六项，加上 T110 补进来的 `restore()` / `restoreSession()`，
再加 T123 补进来的 `switchBranch()`，加上 commit 明细侧的 `commitChanges()`，
与 auto-enable 补进来的 `enableIfEmpty()`——tri-framework-api.md §3 清单十二项到齐；US-314 阶段 A 又补进
从提交建分支的 `checkBranchFromCommit()` / `createBranchFromCommit()`，共十四项。

`switchBranchState` 走**命令**状态而不是查询：切分支没有「空」这一形态，成功就是切过去了
（`VersionManager.switchBranch()` 返回 `void`），被 `requireClean` 拒掉则是一次
`WorkingTreeDirtyError`，落在 `error` 相位。切到当前分支是一次 no-op **成功**，
与 `discard()` 的 `discardedCount: 0` 同形，不是「这里没有内容」。

做成一个记录而不是十四个独立容器：三端的响应式原语都按「一次写入触发一次通知」工作，
十四个容器就是十四条通知路径，而一次 `commit()` 会同时改 `commitState` 与 `statusState`
（命令成功后刷新摘要）——两条路径先后到达时，UI 会看到「提交成功了但摘要还是旧的」
这一帧。

## Properties

### checkBranchFromCommitState \{#checkbranchfromcommitstate\}

```ts
readonly checkBranchFromCommitState: WorkingTreeCommandState<WorkingTreeBranchFromCommitCheck>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:177](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L177)

`checkBranchFromCommit()` 的状态；**没有 empty** —— 能建与三种被拒成因都是结果

---

### commitChangesState \{#commitchangesstate\}

```ts
readonly commitChangesState: WorkingTreeQueryState<CommitChangeSetPage>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:159](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L159)

`commitChanges()` 的状态；空即「这个 commit 没有任何变更单元」（基线节点）

---

### commitState \{#commitstate\}

```ts
readonly commitState: WorkingTreeCommandState<CommitResult>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:162](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L162)

`commit()` 的状态；**没有 empty**

---

### createBranchFromCommitState \{#createbranchfromcommitstate\}

```ts
readonly createBranchFromCommitState: WorkingTreeCommandState<WorkingTreeCreateBranchFromCommitResult>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:180](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L180)

`createBranchFromCommit()` 的状态；**没有 empty** —— 建好了与三种被拒成因都是结果

---

### diffState \{#diffstate\}

```ts
readonly diffState: WorkingTreeQueryState<WorkingTreeDiff>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:153](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L153)

`diff()` 的状态；空即「没有可展示的改动」

---

### discardState \{#discardstate\}

```ts
readonly discardState: WorkingTreeCommandState<WorkingTreeDiscardResult>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:165](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L165)

`discard()` 的状态；**没有 empty**

---

### enableIfEmptyState \{#enableifemptystate\}

```ts
readonly enableIfEmptyState: WorkingTreeCommandState<WorkingTreeEnableIfEmptyResult>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:147](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L147)

`enableIfEmpty()` 的状态；**没有 empty** —— `not_empty` 是结果，不是「没有内容」

---

### enableState \{#enablestate\}

```ts
readonly enableState: WorkingTreeCommandState<CommitCapabilityInfo>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:144](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L144)

`enable()` 的状态

---

### isEnabledState \{#isenabledstate\}

```ts
readonly isEnabledState: WorkingTreeCommandState<boolean>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:141](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L141)

`isEnabled()` 的状态

---

### listCommitsState \{#listcommitsstate\}

```ts
readonly listCommitsState: WorkingTreeQueryState<CommitLogPage>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:156](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L156)

`listCommits()` 的状态；空即「这个分支还没有历史」

---

### restoreSessionState \{#restoresessionstate\}

```ts
readonly restoreSessionState: WorkingTreeQueryState<
  | WorkingTreeRestoreSessionInfo
  | null>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:171](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L171)

`restoreSession()` 的状态；空即「当前分支没有未结束的恢复会话」

---

### restoreState \{#restorestate\}

```ts
readonly restoreState: WorkingTreeCommandState<WorkingTreeRestoreResult>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:168](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L168)

`restore()` 的状态；**没有 empty** —— 四个被拒成因与 `restoredCount: 0` 都是结果

---

### statusState \{#statusstate\}

```ts
readonly statusState: WorkingTreeQueryState<WorkingTreeStatus>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:150](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L150)

`status()` 的状态；空即「没有未提交变更」

---

### switchBranchState \{#switchbranchstate\}

```ts
readonly switchBranchState: WorkingTreeCommandState<void>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:174](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L174)

`switchBranch()` 的状态；**没有 empty** —— 切换只有「切过去了」与「被拒/出错」两种结局
