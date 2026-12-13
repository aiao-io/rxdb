# AiaoRxChangeWhere

```ts
type AiaoRxChangeWhere = RuleGroup<AiaoRxChange> | AiaoRxChangeRuleGroup;
```

Defined in: [packages/rx/src/sync-contract/change-records.ts:9](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/change-records.ts#L9)

变更日志的条件：实体仓储（`entityManager.getRepository(AiaoRxChange)`）用泛型的 `RuleGroup<AiaoRxChange>`，
适配器仓储用静态类型的 `AiaoRxChangeRuleGroup`。
