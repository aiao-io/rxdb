# AiaoRxBranchRuleGroup

```ts
type AiaoRxBranchRuleGroup = RuleGroupBase<
  typeof AiaoRxBranch,
  | 'id'
  | 'activated'
  | 'activeKey'
  | 'fromChangeId'
  | 'local'
  | 'remote'
  | 'createdAt'
  | 'updatedAt'
  | 'parentId'
  | 'changes'
  | 'changes.id'
  | 'changes.remoteId'
  | 'changes.localId'
  | 'changes.type'
  | 'changes.transactionId'
  | 'changes.namespace'
  | 'changes.entity'
  | 'changes.entityId'
  | 'changes.createdAt'
  | 'changes.updatedAt'
  | 'changes.revertChangedAt'
  | 'changes.revertChangeId'
  | 'changes.redoInvalidatedAt'
  | 'changes.branchId'
  | 'syncs'
  | 'syncs.id'
  | 'syncs.namespace'
  | 'syncs.entity'
  | 'syncs.syncType'
  | 'syncs.lastPushedChangeId'
  | 'syncs.lastPushedAt'
  | 'syncs.lastPulledAt'
  | 'syncs.lastPullRemoteChangeId'
  | 'syncs.remoteBackendId'
  | 'syncs.enabled'
  | 'syncs.createdAt'
  | 'syncs.updatedAt'
  | 'syncs.branchId'
  | 'children'
  | 'children.id'
  | 'children.activated'
  | 'children.fromChangeId'
  | 'children.local'
  | 'children.remote'
  | 'children.createdAt'
  | 'children.updatedAt'
  | 'children.parentId'
  | 'parent'
  | 'parent.id'
  | 'parent.activated'
  | 'parent.fromChangeId'
  | 'parent.local'
  | 'parent.remote'
  | 'parent.createdAt'
  | 'parent.updatedAt'
  | 'parent.parentId',
  AiaoRxBranchRule
>;
```

Defined in: [packages/rx/src/system/types.ts:399](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/types.ts#L399)

规则组基类
