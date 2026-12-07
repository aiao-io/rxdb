# CONNECTOR_MUTATION_POLICY

```ts
const CONNECTOR_MUTATION_POLICY: DevToolsMutationPolicy = 'omit';
```

Defined in: [connector-providers.ts:49](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/connector-providers.ts#L49)

页内 connector 的默认写入开关。

## Remarks

默认 `'omit'`：`files` 的 `upload` / `create-directory` / `delete` 都是 `full` 档写操作，
「接上 provider」这一步不应该顺带把写路径也打开。owner 要写入必须显式表态。
