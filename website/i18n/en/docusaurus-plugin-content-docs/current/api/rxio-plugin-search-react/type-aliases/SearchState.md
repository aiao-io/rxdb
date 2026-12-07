# SearchState

```ts
type SearchState = 'idle' | 'loading' | 'success' | 'empty' | 'error';
```

Defined in: [rxio-plugin-search/dist/types.d.ts:50](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-search/dist/types.d.ts#L50)

`SearchHandle` 状态机五态。

- `idle` 空查询（含 trim/转义后为空）
- `loading` 防抖中等待首次结果 / 静默重查 / `retry()`
- `success` 有结果
- `empty` 查询完成但无结果
- `error` 执行失败，保留最后一次查询词与结果

恢复成功的反馈通过框架绑定的 `aria-live` / toast 等呈现，**不引入第六种状态**。
