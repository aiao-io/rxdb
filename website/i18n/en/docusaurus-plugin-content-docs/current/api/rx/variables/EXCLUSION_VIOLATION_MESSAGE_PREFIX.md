# EXCLUSION_VIOLATION_MESSAGE_PREFIX

```ts
const EXCLUSION_VIOLATION_MESSAGE_PREFIX: 'rxdb:exclusion_violation:' = 'rxdb:exclusion_violation:';
```

Defined in: [rx/src/system/exclusion-violation.ts:30](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/system/exclusion-violation.ts#L30)

SQLite 排他触发器 `RAISE` 消息的前缀（PG 侧插件触发器也用同一格式 `rxdb:<kind>:<detail>`）。
