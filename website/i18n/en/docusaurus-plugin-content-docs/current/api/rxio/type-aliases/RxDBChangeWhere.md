# RxDBChangeWhere

```ts
type RxDBChangeWhere = RuleGroup<RxDBChange> | RxDBChangeRuleGroup;
```

Defined in: [rxio/src/sync-contract/change-records.ts:9](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/sync-contract/change-records.ts#L9)

变更日志的条件：实体仓储（`entityManager.getRepository(RxDBChange)`）用泛型的 `RuleGroup<RxDBChange>`，
适配器仓储用静态类型的 `RxDBChangeRuleGroup`。
