# SwitchBranchEventBase

Defined in: [rx/src/rx-events.ts:422](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/rx-events.ts#L422)

三个分支切换事件的共同载荷

## Remarks

不带 `type`，因此它本身不是可派发的事件——`type` 由三个子类各自钉死，
[RxDBEventMap](/api/rx/interfaces/RxDBEventMap.md) 的键靠的就是那个字面量类型。

## Extended by

- [`SwitchBranchBeginEvent`](/api/rx/classes/SwitchBranchBeginEvent.md)
- [`SwitchBranchCommitEvent`](/api/rx/classes/SwitchBranchCommitEvent.md)
- [`SwitchBranchRollbackEvent`](/api/rx/classes/SwitchBranchRollbackEvent.md)

## Constructors

### Constructor

```ts
new SwitchBranchEventBase(branchName): SwitchBranchEventBase;
```

Defined in: [rx/src/rx-events.ts:423](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/rx-events.ts#L423)

#### Parameters

| Parameter    | Type     | Description |
| ------------ | -------- | ----------- |
| `branchName` | `string` | 分支名称    |

#### Returns

`SwitchBranchEventBase`

## Properties

### branchName \{#branchname\}

```ts
readonly branchName: string;
```

Defined in: [rx/src/rx-events.ts:425](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/rx-events.ts#L425)

分支名称
