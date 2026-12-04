# DevToolsErrorOptions

Defined in: [v2/errors.ts:94](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/errors.ts#L94)

创建错误 envelope 时的可选项。

## Properties

### message? \{#message\}

```ts
readonly message?: string;
```

Defined in: [v2/errors.ts:98](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/errors.ts#L98)

静态文案，不得由平台异常拼接而来。

---

### retryable? \{#retryable\}

```ts
readonly retryable?: boolean;
```

Defined in: [v2/errors.ts:96](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/errors.ts#L96)

默认 `false`。
