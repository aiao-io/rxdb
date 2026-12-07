# EXCLUSION_VIOLATION_MESSAGE_PREFIX

```ts
const EXCLUSION_VIOLATION_MESSAGE_PREFIX: 'rxdb:exclusion_violation:' = 'rxdb:exclusion_violation:';
```

Defined in: [rxio/src/system/exclusion-violation.ts:30](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/exclusion-violation.ts#L30)

SQLite 排他触发器 `RAISE` 消息的前缀（PG 侧插件触发器也用同一格式 `rxdb:<kind>:<detail>`）。
