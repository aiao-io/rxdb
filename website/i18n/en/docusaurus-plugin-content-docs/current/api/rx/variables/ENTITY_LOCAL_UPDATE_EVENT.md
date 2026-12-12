# ENTITY_LOCAL_UPDATE_EVENT

```ts
const ENTITY_LOCAL_UPDATE_EVENT: "ENTITY_LOCAL_UPDATE";
```

Defined in: [rx/src/rx-events.ts:19](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/rx-events.ts#L19)

本地实体已成功更新（`type: 'UPDATE'`），载荷同时带 `patch` 与 `inversePatch`，只含变化的字段
