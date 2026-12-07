# DevToolsErrorPayload

Defined in: [v2/errors.ts:84](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/errors.ts#L84)

对外错误 envelope。

## Properties

### code \{#code\}

```ts
readonly code: DevToolsErrorCode;
```

Defined in: [v2/errors.ts:86](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/errors.ts#L86)

穷举联合中的错误码。

---

### message? \{#message\}

```ts
readonly message?: string;
```

Defined in: [v2/errors.ts:90](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/errors.ts#L90)

可选的脱敏说明；必须通过 [isRedactedErrorMessage](/api/rxio-devtools/functions/isRedactedErrorMessage.md)。

---

### retryable \{#retryable\}

```ts
readonly retryable: boolean;
```

Defined in: [v2/errors.ts:88](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/errors.ts#L88)

panel 是否可以原样重试。
