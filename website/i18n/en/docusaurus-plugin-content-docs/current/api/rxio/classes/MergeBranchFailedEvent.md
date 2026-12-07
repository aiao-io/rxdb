# MergeBranchFailedEvent

Defined in: [rxio/src/rxio-events.ts:476](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L476)

分支合并失败事件

## Remarks

语义见 [MERGE\_BRANCH\_FAILED](/api/rxio/variables/MERGE_BRANCH_FAILED.md)：合并没走完，但已应用的部分**不会**被撤销。

## Extends

- [`MergeBranchEventBase`](/api/rxio/classes/MergeBranchEventBase.md)

## Constructors

### Constructor

```ts
new MergeBranchFailedEvent(sourceBranch, targetBranch): MergeBranchFailedEvent;
```

Defined in: [rxio/src/rxio-events.ts:452](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L452)

#### Parameters

| Parameter      | Type     | Description  |
| -------------- | -------- | ------------ |
| `sourceBranch` | `string` | 源分支名称   |
| `targetBranch` | `string` | 目标分支名称 |

#### Returns

`MergeBranchFailedEvent`

#### Inherited from

[`MergeBranchEventBase`](/api/rxio/classes/MergeBranchEventBase.md).[`constructor`](/api/rxio/classes/MergeBranchEventBase.md#constructor)

## Properties

### sourceBranch \{#sourcebranch\}

```ts
readonly sourceBranch: string;
```

Defined in: [rxio/src/rxio-events.ts:454](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L454)

源分支名称

#### Inherited from

[`MergeBranchEventBase`](/api/rxio/classes/MergeBranchEventBase.md).[`sourceBranch`](/api/rxio/classes/MergeBranchEventBase.md#sourcebranch)

---

### targetBranch \{#targetbranch\}

```ts
readonly targetBranch: string;
```

Defined in: [rxio/src/rxio-events.ts:456](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L456)

目标分支名称

#### Inherited from

[`MergeBranchEventBase`](/api/rxio/classes/MergeBranchEventBase.md).[`targetBranch`](/api/rxio/classes/MergeBranchEventBase.md#targetbranch)

---

### type \{#type\}

```ts
readonly type: "MERGE_BRANCH_FAILED" = MERGE_BRANCH_FAILED;
```

Defined in: [rxio/src/rxio-events.ts:477](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L477)
