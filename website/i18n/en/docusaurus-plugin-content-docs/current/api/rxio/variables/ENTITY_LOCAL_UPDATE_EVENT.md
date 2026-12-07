# ENTITY_LOCAL_UPDATE_EVENT

```ts
const ENTITY_LOCAL_UPDATE_EVENT: 'ENTITY_LOCAL_UPDATE';
```

Defined in: [rxio/src/rxio-events.ts:19](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L19)

本地实体已成功更新（`type: 'UPDATE'`），载荷同时带 `patch` 与 `inversePatch`，只含变化的字段
