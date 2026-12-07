# SwitchBranchCommitEvent

Defined in: [rxio/src/rxio-events.ts:435](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L435)

分支切换提交事件

## Extends

- [`SwitchBranchEventBase`](/api/rxio/classes/SwitchBranchEventBase.md)

## Constructors

### Constructor

```ts
new SwitchBranchCommitEvent(branchName): SwitchBranchCommitEvent;
```

Defined in: [rxio/src/rxio-events.ts:423](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L423)

#### Parameters

| Parameter    | Type     | Description |
| ------------ | -------- | ----------- |
| `branchName` | `string` | 分支名称    |

#### Returns

`SwitchBranchCommitEvent`

#### Inherited from

[`SwitchBranchEventBase`](/api/rxio/classes/SwitchBranchEventBase.md).[`constructor`](/api/rxio/classes/SwitchBranchEventBase.md#constructor)

## Properties

### branchName \{#branchname\}

```ts
readonly branchName: string;
```

Defined in: [rxio/src/rxio-events.ts:425](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L425)

分支名称

#### Inherited from

[`SwitchBranchEventBase`](/api/rxio/classes/SwitchBranchEventBase.md).[`branchName`](/api/rxio/classes/SwitchBranchEventBase.md#branchname)

---

### type \{#type\}

```ts
type: 'SWITCH_BRANCH_COMMIT' = SWITCH_BRANCH_COMMIT;
```

Defined in: [rxio/src/rxio-events.ts:436](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L436)
