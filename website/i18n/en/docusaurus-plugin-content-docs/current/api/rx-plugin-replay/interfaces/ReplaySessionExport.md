# ReplaySessionExport

Defined in: [packages/rx-plugin-replay/src/types.ts:72](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-replay/src/types.ts#L72)

`exportSession()` 的结果：会话概要 + 按 `seq` 排好的全部事件。

## Properties

### events \{#events\}

```ts
readonly events: readonly eventWithTime[];
```

Defined in: [packages/rx-plugin-replay/src/types.ts:76](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-replay/src/types.ts#L76)

---

### format \{#format\}

```ts
readonly format: "aiao-rx-replay-session";
```

Defined in: [packages/rx-plugin-replay/src/types.ts:73](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-replay/src/types.ts#L73)

---

### session \{#session\}

```ts
readonly session: ReplaySessionInfo;
```

Defined in: [packages/rx-plugin-replay/src/types.ts:75](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-replay/src/types.ts#L75)

---

### version \{#version\}

```ts
readonly version: 1;
```

Defined in: [packages/rx-plugin-replay/src/types.ts:74](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-replay/src/types.ts#L74)
