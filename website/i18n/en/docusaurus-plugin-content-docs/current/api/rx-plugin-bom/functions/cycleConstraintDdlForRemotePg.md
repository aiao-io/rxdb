# cycleConstraintDdlForRemotePg()

```ts
function cycleConstraintDdlForRemotePg(): string;
```

Defined in: [rx-plugin-bom/src/resolve/cycle-constraint-ddl.ts:9](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/cycle-constraint-ddl.ts#L9)

生成远端 PostgreSQL 的BOM可达性、判环与增量维护部署DDL。

## Returns

`string`

原子回填和存储约束；拓扑写入在Read Committed下按类型/组织取事务锁，整条结构归属链创建后不可改

## Remarks

整段作为一次SQL批次执行，保留调用方已有事务；不改变http/supabase显式不支持状态。
