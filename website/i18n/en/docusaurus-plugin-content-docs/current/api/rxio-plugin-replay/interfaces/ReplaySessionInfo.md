# ReplaySessionInfo

Defined in: [rxio-plugin-replay/src/types.ts:42](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/types.ts#L42)

一个录制会话的概要（`listSessions()` / `exportSession()`）。

## Properties

### bytes \{#bytes\}

```ts
readonly bytes: number;
```

Defined in: [rxio-plugin-replay/src/types.ts:53](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/types.ts#L53)

已落库事件的字节数之和（`JSON.stringify` 后的 UTF-8 长度）。

---

### eventCount \{#eventcount\}

```ts
readonly eventCount: number;
```

Defined in: [rxio-plugin-replay/src/types.ts:51](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/types.ts#L51)

已落库事件数（含标记）。

---

### id \{#id\}

```ts
readonly id: string;
```

Defined in: [rxio-plugin-replay/src/types.ts:43](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/types.ts#L43)

---

### lastEventAt \{#lasteventat\}

```ts
readonly lastEventAt: Date | null;
```

Defined in: [rxio-plugin-replay/src/types.ts:46](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/types.ts#L46)

最后一次成功落库那批里最大的事件时间戳；尚无事件时为 `null`。

---

### startedAt \{#startedat\}

```ts
readonly startedAt: Date;
```

Defined in: [rxio-plugin-replay/src/types.ts:44](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/types.ts#L44)

---

### status \{#status\}

```ts
readonly status: ReplaySessionStatus;
```

Defined in: [rxio-plugin-replay/src/types.ts:47](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/types.ts#L47)

---

### truncatedCode \{#truncatedcode\}

```ts
readonly truncatedCode: ReplayTruncatedCode | null;
```

Defined in: [rxio-plugin-replay/src/types.ts:49](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/types.ts#L49)

`status === 'truncated'` 时必有，否则 `null`。
