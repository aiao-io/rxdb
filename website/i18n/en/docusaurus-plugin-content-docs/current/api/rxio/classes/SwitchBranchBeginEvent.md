# SwitchBranchBeginEvent

Defined in: [rxio/src/rxio-events.ts:430](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L430)

分支切换开始事件

## Extends

- [`SwitchBranchEventBase`](/api/rxio/classes/SwitchBranchEventBase.md)

## Constructors

### Constructor

```ts
new SwitchBranchBeginEvent(branchName): SwitchBranchBeginEvent;
```

Defined in: [rxio/src/rxio-events.ts:423](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L423)

#### Parameters

| Parameter    | Type     | Description |
| ------------ | -------- | ----------- |
| `branchName` | `string` | 分支名称    |

#### Returns

`SwitchBranchBeginEvent`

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
type: 'SWITCH_BRANCH_BEGIN' = SWITCH_BRANCH_BEGIN;
```

Defined in: [rxio/src/rxio-events.ts:431](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L431)
