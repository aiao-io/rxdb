# SearchBackendStatus

```ts
type SearchBackendStatus = 'supported' | 'unverified';
```

Defined in: [rx-plugin-search/src/backend/backend-registry.ts:32](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-search/src/backend/backend-registry.ts#L32)

登记状态。

- `supported` —— 已实测放行
- `unverified` —— 引擎家族对得上，但该宿主环境本轮无法实测，暂不放行

「引擎家族对不上」的 adapter（`http` / `supabase` / …）不进这张表：
它们缺的不是验证，是本地 SQL 连接本身。
