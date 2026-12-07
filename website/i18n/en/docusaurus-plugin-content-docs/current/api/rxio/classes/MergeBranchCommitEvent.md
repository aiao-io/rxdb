# MergeBranchCommitEvent

Defined in: [rxio/src/rxio-events.ts:466](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L466)

分支合并提交事件

## Extends

- [`MergeBranchEventBase`](/api/rxio/classes/MergeBranchEventBase.md)

## Constructors

### Constructor

```ts
new MergeBranchCommitEvent(sourceBranch, targetBranch): MergeBranchCommitEvent;
```

Defined in: [rxio/src/rxio-events.ts:452](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L452)

#### Parameters

| Parameter      | Type     | Description  |
| -------------- | -------- | ------------ |
| `sourceBranch` | `string` | 源分支名称   |
| `targetBranch` | `string` | 目标分支名称 |

#### Returns

`MergeBranchCommitEvent`

#### Inherited from

[`MergeBranchEventBase`](/api/rxio/classes/MergeBranchEventBase.md).[`constructor`](/api/rxio/classes/MergeBranchEventBase.md#constructor)

## Properties

### sourceBranch \{#sourcebranch\}

```ts
readonly sourceBranch: string;
```

Defined in: [rxio/src/rxio-events.ts:454](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L454)

源分支名称

#### Inherited from

[`MergeBranchEventBase`](/api/rxio/classes/MergeBranchEventBase.md).[`sourceBranch`](/api/rxio/classes/MergeBranchEventBase.md#sourcebranch)

---

### targetBranch \{#targetbranch\}

```ts
readonly targetBranch: string;
```

Defined in: [rxio/src/rxio-events.ts:456](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L456)

目标分支名称

#### Inherited from

[`MergeBranchEventBase`](/api/rxio/classes/MergeBranchEventBase.md).[`targetBranch`](/api/rxio/classes/MergeBranchEventBase.md#targetbranch)

---

### type \{#type\}

```ts
readonly type: "MERGE_BRANCH_COMMIT" = MERGE_BRANCH_COMMIT;
```

Defined in: [rxio/src/rxio-events.ts:467](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L467)
