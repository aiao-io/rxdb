# HistoryScope

```ts
type HistoryScope =
  | {
      type: 'database';
    }
  | {
      entity: string;
      namespace: string;
      type: 'repository';
    }
  | {
      repositories: readonly RepositoryIdentifier[];
      type: 'repositories';
    }
  | {
      entity: string;
      entityId: RxDBEntityId;
      namespace: string;
      type: 'entity';
    };
```

Defined in: [rxio/src/sync-contract/VersionManager.interface.ts:230](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/VersionManager.interface.ts#L230)

历史记录作用域配置

## Remarks

`repositories` 是几个仓库合起来的作用域（US-316）：一个页面同时编辑几张有外键关系的表时，
跨这几张表的事务能整条撤销，作用域外的数据不受影响。由 `history([A, B])` 生成时，
两端都在其中的多对多中间表一并列入。
