# DevToolsErrorPayload

Defined in: [rx-devtools/src/v2/errors.ts:84](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/v2/errors.ts#L84)

对外错误 envelope。

## Properties

### code \{#code\}

```ts
readonly code: DevToolsErrorCode;
```

Defined in: [rx-devtools/src/v2/errors.ts:86](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/v2/errors.ts#L86)

穷举联合中的错误码。

---

### message? \{#message\}

```ts
readonly message?: string;
```

Defined in: [rx-devtools/src/v2/errors.ts:90](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/v2/errors.ts#L90)

可选的脱敏说明；必须通过 [isRedactedErrorMessage](/api/rx-devtools/functions/isRedactedErrorMessage.md)。

---

### retryable \{#retryable\}

```ts
readonly retryable: boolean;
```

Defined in: [rx-devtools/src/v2/errors.ts:88](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/v2/errors.ts#L88)

panel 是否可以原样重试。
