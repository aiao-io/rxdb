# EXCLUSION_VIOLATION_MESSAGE_PREFIX

```ts
const EXCLUSION_VIOLATION_MESSAGE_PREFIX: 'rxdb:exclusion_violation:' = 'rxdb:exclusion_violation:';
```

Defined in: [packages/rx/src/system/exclusion-violation.ts:30](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/exclusion-violation.ts#L30)

SQLite 排他触发器 `RAISE` 消息的前缀（PG 侧插件触发器也用同一格式 `rxdb:<kind>:<detail>`）。
