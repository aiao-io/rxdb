# DevToolsErrorFramePayload

Defined in: [v2/wire.ts:142](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/wire.ts#L142)

`ERROR` 载荷；`requestId` 为 `null` 表示 session 级错误，无对应请求。

## Properties

### error \{#error\}

```ts
readonly error: DevToolsErrorPayload;
```

Defined in: [v2/wire.ts:144](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/wire.ts#L144)

---

### requestId \{#requestid\}

```ts
readonly requestId: string | null;
```

Defined in: [v2/wire.ts:143](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/wire.ts#L143)
