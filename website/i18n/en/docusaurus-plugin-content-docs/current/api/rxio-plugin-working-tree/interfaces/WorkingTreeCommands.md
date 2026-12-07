# WorkingTreeCommands

Defined in: [rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts:77](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts#L77)

三端入口对外暴露的十四个命令；签名与 [WorkingTreeManager](/api/rxio-plugin-working-tree/classes/WorkingTreeManager.md)
（以及 `switchBranch` 那一个 [VersionManager](/api/rxio-plugin-history/interfaces/VersionManager.md)）上的同名方法一致。

## Remarks

**签名不做框架化改写**：入参与返回值用的都是核心那一份类型（§1「共享同一份核心类型，
不各自重定义」）。`commit()` 在这里同样是「两个位置参数、CAS 落败走返回值」，
没有为了「好用」而省掉三个捕获位的重载——省掉它就等于让入口内部自己读一次 revision，
而内部读到的恒等于当前值，CAS 永远命中（FR-031 当场失效）。

## Properties

### checkBranchFromCommit \{#checkbranchfromcommit\}

```ts
readonly checkBranchFromCommit: (commitId) => Promise<WorkingTreeBranchFromCommitCheck>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts:106](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts#L106)

判一个可达提交能不能拿来建分支；三种被拒成因走返回值，不是异常

#### Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `commitId` | `string` |

#### Returns

`Promise`&lt;[`WorkingTreeBranchFromCommitCheck`](/api/rxio-plugin-working-tree/type-aliases/WorkingTreeBranchFromCommitCheck.md)&gt;

---

### commit \{#commit\}

```ts
readonly commit: (message, options) => Promise<CommitResult>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts:93](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts#L93)

提交工作树里的全部未提交单元；**没有「空成功」**，零变更时原样抛 `empty_commit`

#### Parameters

| Parameter | Type                                                                         |
| --------- | ---------------------------------------------------------------------------- |
| `message` | `string`                                                                     |
| `options` | [`CommitOptions`](/api/rxio-plugin-working-tree/interfaces/CommitOptions.md) |

#### Returns

`Promise`&lt;[`CommitResult`](/api/rxio-plugin-working-tree/type-aliases/CommitResult.md)&gt;

---

### commitChanges \{#commitchanges\}

```ts
readonly commitChanges: (commitId) => Promise<CommitChangeSetPage>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts:91](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts#L91)

一个 commit 的全部变更单元；基线节点的零单元是 `empty` 相位

#### Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `commitId` | `string` |

#### Returns

`Promise`&lt;[`CommitChangeSetPage`](/api/rxio-plugin-working-tree/interfaces/CommitChangeSetPage.md)&gt;

---

### createBranchFromCommit \{#createbranchfromcommit\}

```ts
readonly createBranchFromCommit: (branchId, commitId) => Promise<WorkingTreeCreateBranchFromCommitResult>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts:108](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts#L108)

从一个可达提交建分支，不切换；三种被拒成因走返回值，不是异常

#### Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `branchId` | `string` |
| `commitId` | `string` |

#### Returns

`Promise`&lt;[`WorkingTreeCreateBranchFromCommitResult`](/api/rxio-plugin-working-tree/type-aliases/WorkingTreeCreateBranchFromCommitResult.md)&gt;

---

### diff \{#diff\}

```ts
readonly diff: (options?) => Promise<WorkingTreeDiff>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts:87](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts#L87)

当前分支相对 HEAD 的未提交改动；零条目是 `empty` 相位

#### Parameters

| Parameter  | Type                                                                                           |
| ---------- | ---------------------------------------------------------------------------------------------- |
| `options?` | [`WorkingTreeDiffOptions`](/api/rxio-plugin-working-tree/interfaces/WorkingTreeDiffOptions.md) |

#### Returns

`Promise`&lt;[`WorkingTreeDiff`](/api/rxio-plugin-working-tree/interfaces/WorkingTreeDiff.md)&gt;

---

### discard \{#discard\}

```ts
readonly discard: (options) => Promise<WorkingTreeDiscardResult>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts:95](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts#L95)

把工作树整体退回 HEAD；`discardedCount: 0` 是 no-op，不是 empty

#### Parameters

| Parameter | Type                                                                                           |
| --------- | ---------------------------------------------------------------------------------------------- |
| `options` | [`WorkingTreeCredentials`](/api/rxio-plugin-working-tree/interfaces/WorkingTreeCredentials.md) |

#### Returns

`Promise`&lt;[`WorkingTreeDiscardResult`](/api/rxio-plugin-working-tree/type-aliases/WorkingTreeDiscardResult.md)&gt;

---

### enable \{#enable\}

```ts
readonly enable: () => Promise<CommitCapabilityInfo>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts:81](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts#L81)

启用提交能力；成功后顺带重读一次 status

#### Returns

`Promise`&lt;[`CommitCapabilityInfo`](/api/rxio-plugin-working-tree/interfaces/CommitCapabilityInfo.md)&gt;

---

### enableIfEmpty \{#enableifempty\}

```ts
readonly enableIfEmpty: () => Promise<WorkingTreeEnableIfEmptyResult>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts:83](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts#L83)

库为空时自动启用、有内容时跳过；三种结局后都顺带重读一次 status

#### Returns

`Promise`&lt;[`WorkingTreeEnableIfEmptyResult`](/api/rxio-plugin-working-tree/type-aliases/WorkingTreeEnableIfEmptyResult.md)&gt;

---

### isEnabled \{#isenabled\}

```ts
readonly isEnabled: () => Promise<boolean>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts:79](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts#L79)

这个库启没启用提交能力；`boolean` 没有空形态，因此走命令状态

#### Returns

`Promise`&lt;`boolean`&gt;

---

### listCommits \{#listcommits\}

```ts
readonly listCommits: (options?) => Promise<CommitLogPage>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts:89](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts#L89)

当前分支的可达提交历史；空历史是 `empty` 相位

#### Parameters

| Parameter  | Type                                                                               |
| ---------- | ---------------------------------------------------------------------------------- |
| `options?` | [`CommitLogOptions`](/api/rxio-plugin-working-tree/interfaces/CommitLogOptions.md) |

#### Returns

`Promise`&lt;[`CommitLogPage`](/api/rxio-plugin-working-tree/interfaces/CommitLogPage.md)&gt;

---

### restore \{#restore\}

```ts
readonly restore: (target, options) => Promise<WorkingTreeRestoreResult>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts:97](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts#L97)

把一个可达历史 commit 的内容写回工作树；四个被拒成因走返回值，不是异常

#### Parameters

| Parameter | Type                                                                                               |
| --------- | -------------------------------------------------------------------------------------------------- |
| `target`  | [`WorkingTreeRestoreTarget`](/api/rxio-plugin-working-tree/interfaces/WorkingTreeRestoreTarget.md) |
| `options` | [`WorkingTreeCredentials`](/api/rxio-plugin-working-tree/interfaces/WorkingTreeCredentials.md)     |

#### Returns

`Promise`&lt;[`WorkingTreeRestoreResult`](/api/rxio-plugin-working-tree/type-aliases/WorkingTreeRestoreResult.md)&gt;

---

### restoreSession \{#restoresession\}

```ts
readonly restoreSession: () => Promise<
  | WorkingTreeRestoreSessionInfo
  | null>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts:102](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts#L102)

当前分支那个未结束的恢复会话；没有就是 `null`，落在 `empty` 相位

#### Returns

`Promise`&lt;
\| [`WorkingTreeRestoreSessionInfo`](/api/rxio-plugin-working-tree/interfaces/WorkingTreeRestoreSessionInfo.md)
\| `null`&gt;

---

### status \{#status\}

```ts
readonly status: () => Promise<WorkingTreeStatus>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts:85](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts#L85)

当前分支的工作树摘要；干净工作树是 `empty` 相位

#### Returns

`Promise`&lt;[`WorkingTreeStatus`](/api/rxio-plugin-working-tree/interfaces/WorkingTreeStatus.md)&gt;

---

### switchBranch \{#switchbranch\}

```ts
readonly switchBranch: (branchId, options?) => Promise<void>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts:104](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts#L104)

切到另一条分支；成功后顺带重读一次 status。被 `requireClean` 拒掉时**抛** `WorkingTreeDirtyError`

#### Parameters

| Parameter  | Type                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------ |
| `branchId` | `string`                                                                                   |
| `options?` | [`RxDBBranchSwitchPreconditions`](/api/rxio/type-aliases/RxDBBranchSwitchPreconditions.md) |

#### Returns

`Promise`&lt;`void`&gt;
