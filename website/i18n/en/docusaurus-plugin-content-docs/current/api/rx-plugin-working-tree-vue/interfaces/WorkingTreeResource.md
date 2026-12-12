# WorkingTreeResource

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:56](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L56)

[useWorkingTree](/api/rx-plugin-working-tree-vue/functions/useWorkingTree.md) 的返回值。

## Remarks

十四个状态字段与核心的 `WorkingTreeAsyncStates` 一一对应，只是每一项各自装进
`ComputedRef`：成员可以安全解构，模板只读了 `statusState` 时，一次 `diff()` 的相位变化
不会让它重新求值。十四个方法的签名与插件包 `WorkingTreeManager`（`switchBranch` 那一个是
`VersionManager`）上的同名方法完全一致 —— 入参与返回值用的都是
`@aiao/rx-plugin-working-tree` 那一份类型，本包**不重定义**（tri-framework-api.md §1）。

三端等价实现：Angular `useWorkingTree()`（`Signal`）、React `useWorkingTree()`
（渲染快照），字段名、方法名与语义完全一致，只是容器形态不同。入口绑定 `setup()` 时注入的库：
`provideRxDB()` 的源换了库，这里仍指着旧库——要跟着换，给用它的组件加 `:key` 随库重建
（React 版在 Provider 换库时自己回到初态）。

`restore()` 的四个被拒成因走**返回值**而不是异常，`restoreState` 因此也**没有 empty**：
「被拒」与「一条都没恢复」都是结果，不是「没有结果」。`restoreSessionState` 的空则只有一个
含义 —— 当前分支没有未结束的恢复会话；`conflicted` 的会话照样**不是**空，它仍占着唯一索引、
仍拦着下一次恢复。

`switchBranch(branchId, options?)` 的 `WorkingTreeSwitchBranchOptions` 由 T123 接进来：
不传第二参时与今天逐字节一致（无条件切换），`{ requireClean: true }` 在工作树非空时**抛**
`WorkingTreeDirtyError` —— 被拒不是返回值，因为那一刻分支根本没切。

## Properties

### checkBranchFromCommit \{#checkbranchfromcommit\}

```ts
readonly checkBranchFromCommit: (commitId) => Promise<WorkingTreeBranchFromCommitCheck>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:114](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L114)

判一个可达提交能不能拿来建分支；三种被拒成因走返回值，不是异常。

#### Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `commitId` | `string` |

#### Returns

`Promise`&lt;[`WorkingTreeBranchFromCommitCheck`](/api/rx-plugin-working-tree/type-aliases/WorkingTreeBranchFromCommitCheck.md)&gt;

---

### checkBranchFromCommitState \{#checkbranchfromcommitstate\}

```ts
readonly checkBranchFromCommitState: ComputedRef<WorkingTreeCommandState<WorkingTreeBranchFromCommitCheck>>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:82](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L82)

上一次 `checkBranchFromCommit()` 的相位；**没有 empty** —— 能建与三种被拒成因都是结果

---

### commit \{#commit\}

```ts
readonly commit: (message, options) => Promise<CommitResult>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:101](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L101)

提交工作树里的**全部**未提交单元；CAS 落败走返回值，不是异常。

#### Parameters

| Parameter | Type                                                                       |
| --------- | -------------------------------------------------------------------------- |
| `message` | `string`                                                                   |
| `options` | [`CommitOptions`](/api/rx-plugin-working-tree/interfaces/CommitOptions.md) |

#### Returns

`Promise`&lt;[`CommitResult`](/api/rx-plugin-working-tree/type-aliases/CommitResult.md)&gt;

---

### commitChanges \{#commitchanges\}

```ts
readonly commitChanges: (commitId) => Promise<CommitChangeSetPage>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:99](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L99)

读一个 commit 的全部变更单元。

#### Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `commitId` | `string` |

#### Returns

`Promise`&lt;[`CommitChangeSetPage`](/api/rx-plugin-working-tree/interfaces/CommitChangeSetPage.md)&gt;

---

### commitChangesState \{#commitchangesstate\}

```ts
readonly commitChangesState: ComputedRef<WorkingTreeQueryState<CommitChangeSetPage>>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:70](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L70)

单个 commit 变更集的相位；零变更单元（基线节点）是 `empty`

---

### commitState \{#commitstate\}

```ts
readonly commitState: ComputedRef<WorkingTreeCommandState<CommitResult>>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:72](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L72)

上一次 `commit()` 的相位；**没有 empty** —— 零未提交变更是 `empty_commit` 错误

---

### createBranchFromCommit \{#createbranchfromcommit\}

```ts
readonly createBranchFromCommit: (branchId, commitId) => Promise<WorkingTreeCreateBranchFromCommitResult>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:116](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L116)

从一个可达提交建分支，不切换、不重读 status；三种被拒成因走返回值，不是异常。

#### Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `branchId` | `string` |
| `commitId` | `string` |

#### Returns

`Promise`&lt;[`WorkingTreeCreateBranchFromCommitResult`](/api/rx-plugin-working-tree/type-aliases/WorkingTreeCreateBranchFromCommitResult.md)&gt;

---

### createBranchFromCommitState \{#createbranchfromcommitstate\}

```ts
readonly createBranchFromCommitState: ComputedRef<WorkingTreeCommandState<WorkingTreeCreateBranchFromCommitResult>>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:84](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L84)

上一次 `createBranchFromCommit()` 的相位；**没有 empty** —— 建好了与三种被拒成因都是结果

---

### diff \{#diff\}

```ts
readonly diff: (options?) => Promise<WorkingTreeDiff>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:95](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L95)

读当前分支相对 HEAD 的未提交改动。

#### Parameters

| Parameter  | Type                                                                                         |
| ---------- | -------------------------------------------------------------------------------------------- |
| `options?` | [`WorkingTreeDiffOptions`](/api/rx-plugin-working-tree/interfaces/WorkingTreeDiffOptions.md) |

#### Returns

`Promise`&lt;[`WorkingTreeDiff`](/api/rx-plugin-working-tree/interfaces/WorkingTreeDiff.md)&gt;

---

### diffState \{#diffstate\}

```ts
readonly diffState: ComputedRef<WorkingTreeQueryState<WorkingTreeDiff>>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:66](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L66)

未提交改动的相位；零条目是 `empty`

---

### discard \{#discard\}

```ts
readonly discard: (options) => Promise<WorkingTreeDiscardResult>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:103](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L103)

把工作树整体退回 HEAD；成功后自动重读一次 status。

#### Parameters

| Parameter | Type                                                                                         |
| --------- | -------------------------------------------------------------------------------------------- |
| `options` | [`WorkingTreeCredentials`](/api/rx-plugin-working-tree/interfaces/WorkingTreeCredentials.md) |

#### Returns

`Promise`&lt;[`WorkingTreeDiscardResult`](/api/rx-plugin-working-tree/type-aliases/WorkingTreeDiscardResult.md)&gt;

---

### discardState \{#discardstate\}

```ts
readonly discardState: ComputedRef<WorkingTreeCommandState<WorkingTreeDiscardResult>>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:74](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L74)

上一次 `discard()` 的相位；**没有 empty** —— `discardedCount: 0` 是成功的 no-op

---

### enable \{#enable\}

```ts
readonly enable: () => Promise<CommitCapabilityInfo>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:89](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L89)

启用提交能力；成功后自动重读一次 status。

#### Returns

`Promise`&lt;[`CommitCapabilityInfo`](/api/rx-plugin-working-tree/interfaces/CommitCapabilityInfo.md)&gt;

---

### enableIfEmpty \{#enableifempty\}

```ts
readonly enableIfEmpty: () => Promise<WorkingTreeEnableIfEmptyResult>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:91](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L91)

库为空时自动启用、有内容时跳过；三种结局后都自动重读一次 status。

#### Returns

`Promise`&lt;[`WorkingTreeEnableIfEmptyResult`](/api/rx-plugin-working-tree/type-aliases/WorkingTreeEnableIfEmptyResult.md)&gt;

---

### enableIfEmptyState \{#enableifemptystate\}

```ts
readonly enableIfEmptyState: ComputedRef<WorkingTreeCommandState<WorkingTreeEnableIfEmptyResult>>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:62](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L62)

上一次 `enableIfEmpty()` 的相位；**没有 empty** —— `not_empty` 是结果，不是「没有内容」

---

### enableState \{#enablestate\}

```ts
readonly enableState: ComputedRef<WorkingTreeCommandState<CommitCapabilityInfo>>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:60](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L60)

上一次 `enable()` 的相位

---

### isEnabled \{#isenabled\}

```ts
readonly isEnabled: () => Promise<boolean>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:87](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L87)

读取这个库启没启用提交能力。

#### Returns

`Promise`&lt;`boolean`&gt;

---

### isEnabledState \{#isenabledstate\}

```ts
readonly isEnabledState: ComputedRef<WorkingTreeCommandState<boolean>>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:58](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L58)

这个库启没启用提交能力；`boolean` 没有空形态，因此**没有 empty 相位**

---

### listCommits \{#listcommits\}

```ts
readonly listCommits: (options?) => Promise<CommitLogPage>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:97](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L97)

读当前分支的可达提交历史。

#### Parameters

| Parameter  | Type                                                                             |
| ---------- | -------------------------------------------------------------------------------- |
| `options?` | [`CommitLogOptions`](/api/rx-plugin-working-tree/interfaces/CommitLogOptions.md) |

#### Returns

`Promise`&lt;[`CommitLogPage`](/api/rx-plugin-working-tree/interfaces/CommitLogPage.md)&gt;

---

### listCommitsState \{#listcommitsstate\}

```ts
readonly listCommitsState: ComputedRef<WorkingTreeQueryState<CommitLogPage>>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:68](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L68)

提交历史的相位；空历史是 `empty`

---

### restore \{#restore\}

```ts
readonly restore: (target, options) => Promise<WorkingTreeRestoreResult>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:105](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L105)

把一个可达历史 commit 的内容写回工作树；被拒走返回值，不是异常。成功与否都重读 status。

#### Parameters

| Parameter | Type                                                                                             |
| --------- | ------------------------------------------------------------------------------------------------ |
| `target`  | [`WorkingTreeRestoreTarget`](/api/rx-plugin-working-tree/interfaces/WorkingTreeRestoreTarget.md) |
| `options` | [`WorkingTreeCredentials`](/api/rx-plugin-working-tree/interfaces/WorkingTreeCredentials.md)     |

#### Returns

`Promise`&lt;[`WorkingTreeRestoreResult`](/api/rx-plugin-working-tree/type-aliases/WorkingTreeRestoreResult.md)&gt;

---

### restoreSession \{#restoresession\}

```ts
readonly restoreSession: () => Promise<
  | WorkingTreeRestoreSessionInfo
  | null>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:110](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L110)

读当前分支那个未结束的恢复会话；没有就是 `null`。

#### Returns

`Promise`&lt;
\| [`WorkingTreeRestoreSessionInfo`](/api/rx-plugin-working-tree/interfaces/WorkingTreeRestoreSessionInfo.md)
\| `null`&gt;

---

### restoreSessionState \{#restoresessionstate\}

```ts
readonly restoreSessionState: ComputedRef<WorkingTreeQueryState<
  | WorkingTreeRestoreSessionInfo
  | null>>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:78](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L78)

未结束恢复会话的相位；没有会话是 `empty`，**带着**那个 `null`

---

### restoreState \{#restorestate\}

```ts
readonly restoreState: ComputedRef<WorkingTreeCommandState<WorkingTreeRestoreResult>>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:76](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L76)

上一次 `restore()` 的相位；**没有 empty** —— 四个被拒成因与 `restoredCount: 0` 都是结果

---

### status \{#status\}

```ts
readonly status: () => Promise<WorkingTreeStatus>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:93](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L93)

读当前分支的工作树摘要。

#### Returns

`Promise`&lt;[`WorkingTreeStatus`](/api/rx-plugin-working-tree/interfaces/WorkingTreeStatus.md)&gt;

---

### statusState \{#statusstate\}

```ts
readonly statusState: ComputedRef<WorkingTreeQueryState<WorkingTreeStatus>>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:64](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L64)

工作树摘要的相位；干净工作树是 `empty`，**带着**那份 status

---

### switchBranch \{#switchbranch\}

```ts
readonly switchBranch: (branchId, options?) => Promise<void>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:112](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L112)

切到另一条分支；被 `requireClean` 拒掉时抛 `WorkingTreeDirtyError`。成功后自动重读一次 status。

#### Parameters

| Parameter  | Type                                                                                     |
| ---------- | ---------------------------------------------------------------------------------------- |
| `branchId` | `string`                                                                                 |
| `options?` | [`RxDBBranchSwitchPreconditions`](/api/rx/type-aliases/RxDBBranchSwitchPreconditions.md) |

#### Returns

`Promise`&lt;`void`&gt;

---

### switchBranchState \{#switchbranchstate\}

```ts
readonly switchBranchState: ComputedRef<WorkingTreeCommandState<void>>;
```

Defined in: [rx-plugin-working-tree-vue/src/use-working-tree.ts:80](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-working-tree-vue/src/use-working-tree.ts#L80)

上一次 `switchBranch()` 的相位；**没有 empty** —— 切到当前分支是成功的 no-op
