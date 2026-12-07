# EntityOperationPermission

```ts
type EntityOperationPermission = 'both' | 'system' | EntityOperationRule;
```

Defined in: [rxio/src/entity/entity-options.interface.ts:78](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-options.interface.ts#L78)

单个写操作对谁开放

- `'both'`：用户与系统都可以（默认）
- `'system'`：只许系统写，用户经门面 `Repository` 写会被拦下
- [EntityOperationRule](/api/rxio/interfaces/EntityOperationRule.md)：用户要在行的作用域上有所需权限（US-029），要求实体声明 [EntityAccessOptions.scope](/api/rxio/interfaces/EntityAccessOptions.md#scope)

## Remarks

不支持 `'none'`（谁都不许写）：真正的不可变要靠 SQL 触发器兜底，门面一层挡不住同步、
迁移与适配器直写，声明了也只是假象。不支持 `'user'`（只许用户、不许系统）：在分层模型里
「系统」就是门面之下的适配器与执行器路径，这一层无从判断某次直写是不是「用户的意思」。
