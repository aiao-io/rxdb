# MergeBranchEventBase

Defined in: [rxio/src/rxio-events.ts:451](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L451)

三个分支合并事件的共同载荷

## Remarks

与 [SwitchBranchEventBase](/api/rxio/classes/SwitchBranchEventBase.md) 同样不带 `type`，由子类钉死。
两个分支名都是**名称**而不是 id，直接用于面向用户的提示。

## Extended by

- [`MergeBranchBeginEvent`](/api/rxio/classes/MergeBranchBeginEvent.md)
- [`MergeBranchCommitEvent`](/api/rxio/classes/MergeBranchCommitEvent.md)
- [`MergeBranchFailedEvent`](/api/rxio/classes/MergeBranchFailedEvent.md)

## Constructors

### Constructor

```ts
new MergeBranchEventBase(sourceBranch, targetBranch): MergeBranchEventBase;
```

Defined in: [rxio/src/rxio-events.ts:452](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L452)

#### Parameters

| Parameter      | Type     | Description  |
| -------------- | -------- | ------------ |
| `sourceBranch` | `string` | 源分支名称   |
| `targetBranch` | `string` | 目标分支名称 |

#### Returns

`MergeBranchEventBase`

## Properties

### sourceBranch \{#sourcebranch\}

```ts
readonly sourceBranch: string;
```

Defined in: [rxio/src/rxio-events.ts:454](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L454)

源分支名称

---

### targetBranch \{#targetbranch\}

```ts
readonly targetBranch: string;
```

Defined in: [rxio/src/rxio-events.ts:456](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L456)

目标分支名称
