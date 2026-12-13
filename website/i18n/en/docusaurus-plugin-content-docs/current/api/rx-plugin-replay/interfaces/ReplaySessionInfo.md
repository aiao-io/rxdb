# ReplaySessionInfo

Defined in: [packages/rx-plugin-replay/src/types.ts:49](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-replay/src/types.ts#L49)

一个录制会话的概要（`listSessions()` / `exportSession()`）。

## Properties

### bytes \{#bytes\}

```ts
readonly bytes: number;
```

Defined in: [packages/rx-plugin-replay/src/types.ts:60](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-replay/src/types.ts#L60)

已落库事件的字节数之和（`JSON.stringify` 后的 UTF-8 长度）。

---

### eventCount \{#eventcount\}

```ts
readonly eventCount: number;
```

Defined in: [packages/rx-plugin-replay/src/types.ts:58](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-replay/src/types.ts#L58)

已落库事件数（含标记）。

---

### id \{#id\}

```ts
readonly id: string;
```

Defined in: [packages/rx-plugin-replay/src/types.ts:50](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-replay/src/types.ts#L50)

---

### lastEventAt \{#lasteventat\}

```ts
readonly lastEventAt: Date | null;
```

Defined in: [packages/rx-plugin-replay/src/types.ts:53](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-replay/src/types.ts#L53)

最后一次成功落库那批里最大的事件时间戳；尚无事件时为 `null`。

---

### startedAt \{#startedat\}

```ts
readonly startedAt: Date;
```

Defined in: [packages/rx-plugin-replay/src/types.ts:51](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-replay/src/types.ts#L51)

---

### status \{#status\}

```ts
readonly status: ReplaySessionStatus;
```

Defined in: [packages/rx-plugin-replay/src/types.ts:54](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-replay/src/types.ts#L54)

---

### truncatedCode \{#truncatedcode\}

```ts
readonly truncatedCode: ReplayTruncatedCode | null;
```

Defined in: [packages/rx-plugin-replay/src/types.ts:56](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-replay/src/types.ts#L56)

`status === 'truncated'` 时必有，否则 `null`。
