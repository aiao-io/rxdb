# BOM_CYCLE_DEPTH_LIMIT

```ts
const BOM_CYCLE_DEPTH_LIMIT: 128 = 128;
```

Defined in: [rx-plugin-bom/src/backend/constants.ts:2](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/backend/constants.ts#L2)

判环递归 CTE 的深度硬上限；触顶即拒绝，避免把无法完成的判定当成无环。
