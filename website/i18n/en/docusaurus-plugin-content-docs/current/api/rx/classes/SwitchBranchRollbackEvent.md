# SwitchBranchRollbackEvent

Defined in: [packages/rx/src/rx-events.ts:440](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L440)

分支切换回滚事件

## Extends

- [`SwitchBranchEventBase`](/api/rx/classes/SwitchBranchEventBase.md)

## Constructors

### Constructor

```ts
new SwitchBranchRollbackEvent(branchName): SwitchBranchRollbackEvent;
```

Defined in: [packages/rx/src/rx-events.ts:423](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L423)

#### Parameters

| Parameter    | Type     | Description |
| ------------ | -------- | ----------- |
| `branchName` | `string` | 分支名称    |

#### Returns

`SwitchBranchRollbackEvent`

#### Inherited from

[`SwitchBranchEventBase`](/api/rx/classes/SwitchBranchEventBase.md).[`constructor`](/api/rx/classes/SwitchBranchEventBase.md#constructor)

## Properties

### branchName \{#branchname\}

```ts
readonly branchName: string;
```

Defined in: [packages/rx/src/rx-events.ts:425](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L425)

分支名称

#### Inherited from

[`SwitchBranchEventBase`](/api/rx/classes/SwitchBranchEventBase.md).[`branchName`](/api/rx/classes/SwitchBranchEventBase.md#branchname)

---

### type \{#type\}

```ts
type: 'SWITCH_BRANCH_ROLLBACK' = SWITCH_BRANCH_ROLLBACK;
```

Defined in: [packages/rx/src/rx-events.ts:441](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L441)
