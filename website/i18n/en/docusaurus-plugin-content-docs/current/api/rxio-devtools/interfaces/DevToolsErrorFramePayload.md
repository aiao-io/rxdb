# DevToolsErrorFramePayload

Defined in: [v2/wire.ts:142](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/v2/wire.ts#L142)

`ERROR` 载荷；`requestId` 为 `null` 表示 session 级错误，无对应请求。

## Properties

### error \{#error\}

```ts
readonly error: DevToolsErrorPayload;
```

Defined in: [v2/wire.ts:144](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/v2/wire.ts#L144)

---

### requestId \{#requestid\}

```ts
readonly requestId: string | null;
```

Defined in: [v2/wire.ts:143](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/v2/wire.ts#L143)
