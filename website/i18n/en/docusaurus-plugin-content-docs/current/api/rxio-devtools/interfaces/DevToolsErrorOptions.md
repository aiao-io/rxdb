# DevToolsErrorOptions

Defined in: [v2/errors.ts:94](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/v2/errors.ts#L94)

创建错误 envelope 时的可选项。

## Properties

### message? \{#message\}

```ts
readonly message?: string;
```

Defined in: [v2/errors.ts:98](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/v2/errors.ts#L98)

静态文案，不得由平台异常拼接而来。

---

### retryable? \{#retryable\}

```ts
readonly retryable?: boolean;
```

Defined in: [v2/errors.ts:96](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/v2/errors.ts#L96)

默认 `false`。
