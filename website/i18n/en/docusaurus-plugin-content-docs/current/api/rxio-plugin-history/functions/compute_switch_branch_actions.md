# compute_switch_branch_actions()

```ts
function compute_switch_branch_actions(readers, branchId, fromBranchId?): Promise<SwitchVersionActions<EntityType>>;
```

Defined in: [rxio-plugin-history/src/switch-branch-actions.ts:56](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-history/src/switch-branch-actions.ts#L56)

**`Internal`**

用给定的仓库算「从当前 active 分支切到 `branchId`」要落的增删改——
switch\_branch\_actions 的本体。

## Parameters

| Parameter       | Type                                                                                            | Description                                                                                      |
| --------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `readers`       | [`SwitchBranchActionReaders`](/api/rxio-plugin-history/interfaces/SwitchBranchActionReaders.md) | 见 [SwitchBranchActionReaders](/api/rxio-plugin-history/interfaces/SwitchBranchActionReaders.md) |
| `branchId`      | `string`                                                                                        | 要切换到的分支 id                                                                                |
| `fromBranchId?` | `string`                                                                                        | 起点分支；不给就是主检出位激活的那一条                                                           |

## Returns

`Promise`&lt;[`SwitchVersionActions`](/api/rxio/interfaces/SwitchVersionActions.md)&lt;[`EntityType`](/api/rxio/type-aliases/EntityType.md)&gt;&gt;

切换分支所需的操作序列

## Remarks

拆出来是给 `@aiao/rxio-plugin-working-tree` 的物化屏障用的：屏障要先把来源分支的投影撤掉，
再铺目标分支的快照，而它跑在 `switchBranch` 的 `prepare` 里，手上只有事务执行器的仓库——
绑在适配器上的本地仓库会在同一条连接上等屏障自己那笔事务，死锁。另写一份同义计算，
迟早会在「回滚标记算不算」上与普通切换分叉。

起点不是主检出位那一条的调用方（US-314：挂在可写检出位上的实例，数据是那套表持有的分支）给 `fromBranchId`。
