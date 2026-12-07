# SwitchBranchEventBase

Defined in: [rxio/src/rxio-events.ts:422](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L422)

三个分支切换事件的共同载荷

## Remarks

不带 `type`，因此它本身不是可派发的事件——`type` 由三个子类各自钉死，
[RxDBEventMap](/api/rxio/interfaces/RxDBEventMap.md) 的键靠的就是那个字面量类型。

## Extended by

- [`SwitchBranchBeginEvent`](/api/rxio/classes/SwitchBranchBeginEvent.md)
- [`SwitchBranchCommitEvent`](/api/rxio/classes/SwitchBranchCommitEvent.md)
- [`SwitchBranchRollbackEvent`](/api/rxio/classes/SwitchBranchRollbackEvent.md)

## Constructors

### Constructor

```ts
new SwitchBranchEventBase(branchName): SwitchBranchEventBase;
```

Defined in: [rxio/src/rxio-events.ts:423](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L423)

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

Defined in: [rxio/src/rxio-events.ts:425](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L425)

分支名称
