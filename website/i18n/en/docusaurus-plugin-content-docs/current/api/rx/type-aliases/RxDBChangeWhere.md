# RxDBChangeWhere

```ts
type RxDBChangeWhere = 
  | RuleGroup<RxDBChange>
  | RxDBChangeRuleGroup;
```

Defined in: [rx/src/sync-contract/change-records.ts:9](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/sync-contract/change-records.ts#L9)

变更日志的条件：实体仓储（`entityManager.getRepository(RxDBChange)`）用泛型的 `RuleGroup<RxDBChange>`，
适配器仓储用静态类型的 `RxDBChangeRuleGroup`。
