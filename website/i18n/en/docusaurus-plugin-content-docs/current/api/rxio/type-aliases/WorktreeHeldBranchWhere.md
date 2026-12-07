# WorktreeHeldBranchWhere

```ts
type WorktreeHeldBranchWhere =
  | {
      combinator: 'and';
      rules: [
        {
          field: 'activated';
          operator: '=';
          value: true;
        }
      ];
    }
  | {
      combinator: 'and';
      rules: [
        {
          field: 'activeKey';
          operator: '=';
          value: string;
        }
      ];
    };
```

Defined in: [rxio/src/system/worktree-table-set.ts:67](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/worktree-table-set.ts#L67)

[WorktreeTableSet.heldBranchWhere](/api/rxio/classes/WorktreeTableSet.md#heldbranchwhere) 的形状：只有一条规则的条件组

## Remarks

写成具体的字面量形状，不写成分支表的规则组类型：它要同时交给系统表仓储（`RxDBBranchRuleGroup`）与通用仓储
（`RuleGroup<RxDBBranch>`），这两个类型互不可赋值，具体形状对两边都可赋值。
